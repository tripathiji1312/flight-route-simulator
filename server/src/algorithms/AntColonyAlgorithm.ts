import {
  OptimizationContext,
  OptimizationResult,
  AntColonyResult,
  AntColonyNode,
  RouteNode,
  RouteConnection,
  Coordinate,
  Waypoint,
  WeatherCondition
} from '../types/optimization'
import { CalculationUtils } from '../utils/calculations'

export class AntColonyAlgorithm {
  private context: OptimizationContext
  private nodes: Map<string, AntColonyNode>
  private graph: Map<string, RouteConnection[]>
  private pheromoneMatrix: Map<string, Map<string, number>>
  private config: any

  constructor(context: OptimizationContext, config: any = {}) {
    this.context = context
    this.config = {
      antCount: config.antCount || 30,
      iterations: config.iterations || 50,
      evaporationRate: config.evaporationRate || 0.1,
      alpha: config.alpha || 1.0, // Pheromone importance
      beta: config.beta || 2.0, // Distance importance
      initialPheromone: config.initialPheromone || 1.0,
      ...config
    }
    this.nodes = new Map()
    this.graph = new Map()
    this.pheromoneMatrix = new Map()
    this.buildGraph()
    this.initializePheromoneMatrix()
  }

  /**
   * Build the graph from waypoints and connections
   */
  private buildGraph(): void {
    // Initialize nodes
    this.context.waypoints.forEach(waypoint => {
      this.nodes.set(waypoint.id, {
        id: waypoint.id,
        pheromone: this.config.initialPheromone,
        distance: 0,
        connections: new Map()
      })
    })

    // Build connections
    this.context.waypoints.forEach(waypoint => {
      const connections: RouteConnection[] = []
      
      this.context.waypoints.forEach(target => {
        if (waypoint.id !== target.id) {
          const connection = this.createConnection(waypoint, target)
          if (connection) {
            connections.push(connection)
            this.nodes.get(waypoint.id)!.connections.set(target.id, connection.distance)
          }
        }
      })
      
      this.graph.set(waypoint.id, connections)
    })
  }

  /**
   * Initialize pheromone matrix
   */
  private initializePheromoneMatrix(): void {
    for (const waypoint of this.context.waypoints) {
      this.pheromoneMatrix.set(waypoint.id, new Map())
      
      for (const target of this.context.waypoints) {
        if (waypoint.id !== target.id) {
          this.pheromoneMatrix.get(waypoint.id)!.set(target.id, this.config.initialPheromone)
        }
      }
    }
  }

  /**
   * Create a connection between two waypoints
   */
  private createConnection(from: RouteNode, to: RouteNode): RouteConnection | null {
    const distance = CalculationUtils.calculateGreatCircleDistance(from.coordinate, to.coordinate)
    
    // Check constraints
    if (this.context.constraints.maxDistance && distance > this.context.constraints.maxDistance) {
      return null
    }

    // Check if connection passes through restricted areas
    if (this.context.constraints.avoidRestrictedAreas && 
        this.context.restrictedAreas && 
        this.passesThroughRestrictedAreas(from.coordinate, to.coordinate)) {
      return null
    }

    // Calculate weather impact
    const weatherImpact = this.calculateWeatherImpact(from, to)
    
    // Calculate air traffic impact
    const airTrafficImpact = this.calculateAirTrafficImpact(from, to)
    
    // Calculate flight metrics
    const time = CalculationUtils.calculateFlightDuration(distance, this.context.aircraft.cruiseSpeed, weatherImpact)
    const fuelConsumption = CalculationUtils.calculateFuelConsumption(
      distance,
      this.context.aircraft.fuelConsumption,
      weatherImpact,
      from.coordinate.altitude || 10000
    )
    const cost = CalculationUtils.calculateFlightCost(distance, fuelConsumption, time, this.context.aircraft)
    
    // Calculate safety score
    const safetyScore = this.calculateSafetyScore(from, to)

    return {
      from: from.id,
      to: to.id,
      distance,
      time,
      fuelConsumption,
      cost,
      weatherImpact,
      airTrafficImpact,
      safetyScore
    }
  }

  /**
   * Check if a connection passes through restricted areas
   */
  private passesThroughRestrictedAreas(from: Coordinate, to: Coordinate): boolean {
    if (!this.context.restrictedAreas) return false
    
    // Check multiple points along the connection
    const numChecks = 5
    for (let i = 1; i < numChecks; i++) {
      const t = i / numChecks
      const lat = from.latitude + (to.latitude - from.latitude) * t
      const lon = from.longitude + (to.longitude - from.longitude) * t
      
      const checkPoint: Coordinate = { latitude: lat, longitude: lon }
      if (CalculationUtils.isInRestrictedArea(checkPoint, this.context.restrictedAreas)) {
        return true
      }
    }
    
    return false
  }

  /**
   * Calculate weather impact for a connection
   */
  private calculateWeatherImpact(from: RouteNode, to: RouteNode): number {
    const fromWeather = from.weather
    const toWeather = to.weather
    
    if (!fromWeather && !toWeather) return 1.0
    
    const fromImpact = fromWeather ? CalculationUtils.calculateWeatherImpact(fromWeather) : 1.0
    const toImpact = toWeather ? CalculationUtils.calculateWeatherImpact(toWeather) : 1.0
    
    return (fromImpact + toImpact) / 2
  }

  /**
   * Calculate air traffic impact for a connection
   */
  private calculateAirTrafficImpact(from: RouteNode, to: RouteNode): number {
    const fromDensity = from.airTrafficDensity || 0
    const toDensity = to.airTrafficDensity || 0
    const avgDensity = (fromDensity + toDensity) / 2
    
    return CalculationUtils.calculateAirTrafficImpact(avgDensity)
  }

  /**
   * Calculate safety score for a connection
   */
  private calculateSafetyScore(from: RouteNode, to: RouteNode): number {
    const fromWeather = from.weather
    const toWeather = to.weather
    
    const fromSafety = fromWeather ? 
      CalculationUtils.calculateSafetyScore(fromWeather, from.airTrafficDensity || 0, from.restricted || false) : 1.0
    const toSafety = toWeather ? 
      CalculationUtils.calculateSafetyScore(toWeather, to.airTrafficDensity || 0, to.restricted || false) : 1.0
    
    return (fromSafety + toSafety) / 2
  }

  /**
   * Execute Ant Colony Optimization
   */
  async execute(): Promise<AntColonyResult> {
    const startTime = Date.now()
    
    try {
      // Find origin and destination nodes
      const originNode = this.findClosestNode(this.context.origin)
      const destinationNode = this.findClosestNode(this.context.destination)
      
      if (!originNode || !destinationNode) {
        throw new Error('Could not find valid origin or destination nodes')
      }

      let bestPath: string[] = []
      let bestPathLength = Infinity
      const antPaths: string[][] = []

      // Main iteration loop
      for (let iteration = 0; iteration < this.config.iterations; iteration++) {
        const iterationPaths: string[][] = []
        
        // Each ant finds a path
        for (let ant = 0; ant < this.config.antCount; ant++) {
          const path = this.antFindPath(originNode.id, destinationNode.id)
          if (path.length > 0) {
            iterationPaths.push(path)
            
            // Calculate path length
            const pathLength = this.calculatePathLength(path)
            if (pathLength < bestPathLength) {
              bestPathLength = pathLength
              bestPath = [...path]
            }
          }
        }
        
        antPaths.push(...iterationPaths)
        
        // Update pheromone trails
        this.updatePheromoneTrails(iterationPaths)
        
        // Evaporate pheromone
        this.evaporatePheromone()
      }

      // Create route from best path
      const route = await this.createRoute(bestPath)
      
      const processingTime = Date.now() - startTime

      return {
        algorithm: 'antColony',
        route,
        scores: {
          time: 1 / route.totalDuration,
          fuel: 1 / route.totalFuelConsumption,
          cost: 1 / route.totalCost,
          safety: route.safetyScore,
          overall: this.calculateOverallScore(route)
        },
        metadata: {
          processingTime,
          iterations: this.config.iterations,
          convergence: this.checkConvergence(antPaths),
          confidence: this.calculateConfidence(route, this.config.iterations)
        },
        pheromoneMatrix: this.pheromoneMatrix,
        antPaths
      }

    } catch (error) {
      throw new Error(`Ant Colony algorithm failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Simulate ant finding a path
   */
  private antFindPath(originId: string, destinationId: string): string[] {
    const path: string[] = [originId]
    const visited = new Set<string>([originId])
    let current = originId
    
    // Try to find path to destination
    let attempts = 0
    const maxAttempts = 100
    
    while (current !== destinationId && attempts < maxAttempts) {
      attempts++
      
      const nextNode = this.selectNextNode(current, visited, destinationId)
      if (!nextNode) {
        // If no valid next node, try to connect directly to destination
        const directConnection = this.graph.get(current)?.find(conn => conn.to === destinationId)
        if (directConnection) {
          path.push(destinationId)
          break
        } else {
          // Reset and try again
          path.length = 1
          visited.clear()
          visited.add(originId)
          current = originId
          continue
        }
      }
      
      path.push(nextNode)
      visited.add(nextNode)
      current = nextNode
    }
    
    // Ensure destination is reached
    if (path[path.length - 1] !== destinationId) {
      path.push(destinationId)
    }
    
    return path
  }

  /**
   * Select next node for ant using pheromone and distance
   */
  private selectNextNode(current: string, visited: Set<string>, destinationId: string): string | null {
    const connections = this.graph.get(current) || []
    const validConnections = connections.filter(conn => !visited.has(conn.to))
    
    if (validConnections.length === 0) return null
    
    // Calculate probabilities for each valid connection
    const probabilities: Array<{ node: string; probability: number }> = []
    let totalProbability = 0
    
    for (const connection of validConnections) {
      const pheromone = this.pheromoneMatrix.get(current)?.get(connection.to) || this.config.initialPheromone
      const distance = connection.distance
      
      // Calculate attractiveness (pheromone^alpha * (1/distance)^beta)
      const attractiveness = Math.pow(pheromone, this.config.alpha) * Math.pow(1 / distance, this.config.beta)
      
      // Bonus for connections to destination
      const bonus = connection.to === destinationId ? 2.0 : 1.0
      
      const probability = attractiveness * bonus
      probabilities.push({ node: connection.to, probability })
      totalProbability += probability
    }
    
    if (totalProbability === 0) {
      // If no valid probabilities, select randomly
      const randomIndex = Math.floor(Math.random() * validConnections.length)
      return validConnections[randomIndex].to
    }
    
    // Normalize probabilities
    for (const prob of probabilities) {
      prob.probability /= totalProbability
    }
    
    // Select node based on probabilities
    const random = Math.random()
    let cumulativeProbability = 0
    
    for (const prob of probabilities) {
      cumulativeProbability += prob.probability
      if (random <= cumulativeProbability) {
        return prob.node
      }
    }
    
    return probabilities[probabilities.length - 1].node
  }

  /**
   * Update pheromone trails based on ant paths
   */
  private updatePheromoneTrails(paths: string[][]): void {
    for (const path of paths) {
      const pathLength = this.calculatePathLength(path)
      const pheromoneDeposit = 1 / pathLength // Shorter paths get more pheromone
      
      // Deposit pheromone on each edge of the path
      for (let i = 0; i < path.length - 1; i++) {
        const from = path[i]
        const to = path[i + 1]
        
        const currentPheromone = this.pheromoneMatrix.get(from)?.get(to) || this.config.initialPheromone
        const newPheromone = currentPheromone + pheromoneDeposit
        
        this.pheromoneMatrix.get(from)!.set(to, newPheromone)
      }
    }
  }

  /**
   * Evaporate pheromone trails
   */
  private evaporatePheromone(): void {
    for (const [from, connections] of this.pheromoneMatrix) {
      for (const [to, pheromone] of connections) {
        const evaporatedPheromone = pheromone * (1 - this.config.evaporationRate)
        connections.set(to, evaporatedPheromone)
      }
    }
  }

  /**
   * Calculate path length
   */
  private calculatePathLength(path: string[]): number {
    let totalLength = 0
    
    for (let i = 1; i < path.length; i++) {
      const from = path[i - 1]
      const to = path[i]
      
      const connections = this.graph.get(from) || []
      const connection = connections.find(c => c.to === to)
      
      if (connection) {
        totalLength += connection.distance
      }
    }
    
    return totalLength
  }

  /**
   * Check if algorithm has converged
   */
  private checkConvergence(antPaths: string[][]): boolean {
    if (antPaths.length < 10) return false
    
    // Check if recent paths are similar
    const recentPaths = antPaths.slice(-10)
    const pathLengths = recentPaths.map(path => this.calculatePathLength(path))
    
    const avgLength = pathLengths.reduce((sum, length) => sum + length, 0) / pathLengths.length
    const variance = pathLengths.reduce((sum, length) => sum + Math.pow(length - avgLength, 2), 0) / pathLengths.length
    
    // Low variance indicates convergence
    return variance / avgLength < 0.01
  }

  /**
   * Find the closest node to a coordinate
   */
  private findClosestNode(coordinate: Coordinate): RouteNode | null {
    let closest: RouteNode | null = null
    let minDistance = Infinity

    for (const waypoint of this.context.waypoints) {
      const distance = CalculationUtils.calculateGreatCircleDistance(coordinate, waypoint.coordinate)
      if (distance < minDistance) {
        minDistance = distance
        closest = waypoint
      }
    }

    return closest
  }

  /**
   * Create route from path
   */
  private async createRoute(path: string[]): Promise<any> {
    const waypoints: Waypoint[] = []
    let totalDistance = 0
    let totalDuration = 0
    let totalFuelConsumption = 0
    let totalCost = 0
    const weatherConditions: WeatherCondition[] = []

    for (let i = 0; i < path.length; i++) {
      const nodeId = path[i]
      const node = this.context.waypoints.find(w => w.id === nodeId)!
      
      if (i > 0) {
        const prevNodeId = path[i - 1]
        const connection = this.graph.get(prevNodeId)?.find(c => c.to === nodeId)!
        
        totalDistance += connection.distance
        totalDuration += connection.time
        totalFuelConsumption += connection.fuelConsumption
        totalCost += connection.cost
      }

      const waypoint: Waypoint = {
        id: node.id,
        latitude: node.coordinate.latitude,
        longitude: node.coordinate.longitude,
        altitude: node.coordinate.altitude || 10000,
        timestamp: new Date(Date.now() + i * 3600000).toISOString(),
        distance: totalDistance,
        fuelRemaining: 100 - (i / path.length) * 20,
        weatherConditions: node.weather,
        airTrafficDensity: node.airTrafficDensity,
        restricted: node.restricted
      }

      waypoints.push(waypoint)
      
      if (node.weather) {
        weatherConditions.push(node.weather)
      }
    }

    const efficiencyMetrics = CalculationUtils.calculateEfficiencyMetrics(
      { totalDistance, totalFuelConsumption, totalDuration, totalCost, waypoints },
      this.context
    )

    return {
      id: `antcolony_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      waypoints,
      totalDistance,
      totalDuration,
      totalFuelConsumption,
      totalCost,
      fuelEfficiency: efficiencyMetrics.fuelEfficiency,
      timeEfficiency: efficiencyMetrics.timeEfficiency,
      costEfficiency: efficiencyMetrics.costEfficiency,
      safetyScore: efficiencyMetrics.safetyScore,
      weatherConditions,
      restrictions: this.getRouteRestrictions(waypoints),
      airTrafficImpact: this.calculateOverallAirTrafficImpact(waypoints),
      confidence: this.calculateConfidence({ totalDistance, totalDuration, totalFuelConsumption, totalCost }),
      createdAt: new Date().toISOString()
    }
  }

  /**
   * Get route restrictions
   */
  private getRouteRestrictions(waypoints: Waypoint[]): string[] {
    const restrictions: string[] = []
    
    if (this.context.constraints.avoidWeather) {
      restrictions.push('Weather avoidance enabled')
    }
    
    if (this.context.constraints.avoidRestrictedAreas) {
      restrictions.push('Restricted areas avoided')
    }
    
    if (this.context.constraints.preferDirect) {
      restrictions.push('Direct route preference')
    }
    
    return restrictions
  }

  /**
   * Calculate overall air traffic impact
   */
  private calculateOverallAirTrafficImpact(waypoints: Waypoint[]): number {
    const impacts = waypoints.map(wp => wp.airTrafficDensity || 0)
    return impacts.reduce((sum, impact) => sum + impact, 0) / impacts.length
  }

  /**
   * Calculate overall score
   */
  private calculateOverallScore(route: any): number {
    const weights = this.context.preferences.algorithmWeights || {
      time: 0.25,
      fuel: 0.25,
      cost: 0.25,
      safety: 0.25
    }

    return CalculationUtils.calculateWeightedScore({
      time: 1 / route.totalDuration,
      fuel: 1 / route.totalFuelConsumption,
      cost: 1 / route.totalCost,
      safety: route.safetyScore
    }, weights)
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(route: any): number {
    // Base confidence on route quality and ant colony performance
    const routeConfidence = Math.min(1.0, 
      (route.totalDistance / 1000) + // Distance factor
      (route.safetyScore) + // Safety factor
      (1 - route.totalCost / 100000) // Cost factor
    ) / 3
    
    const antColonyConfidence = 0.85 // Ant colony algorithms are good for optimization
    
    return (routeConfidence + antColonyConfidence) / 2
  }
} 