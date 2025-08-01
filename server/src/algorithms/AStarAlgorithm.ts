import {
  OptimizationContext,
  OptimizationResult,
  AStarResult,
  AStarNode,
  RouteNode,
  RouteConnection,
  Coordinate,
  Waypoint,
  WeatherCondition
} from '../types/optimization'
import { CalculationUtils } from '../utils/calculations'

export class AStarAlgorithm {
  private context: OptimizationContext
  private nodes: Map<string, AStarNode>
  private graph: Map<string, RouteConnection[]>
  private config: any
  private openSet: Set<string>
  private closedSet: Set<string>

  constructor(context: OptimizationContext, config: any = {}) {
    this.context = context
    this.config = {
      heuristicFunction: config.heuristicFunction || 'greatCircle',
      maxIterations: config.maxIterations || 1000,
      ...config
    }
    this.nodes = new Map()
    this.graph = new Map()
    this.openSet = new Set()
    this.closedSet = new Set()
    this.buildGraph()
  }

  /**
   * Build the graph from waypoints and connections
   */
  private buildGraph(): void {
    // Initialize nodes
    this.context.waypoints.forEach(waypoint => {
      this.nodes.set(waypoint.id, {
        id: waypoint.id,
        g: Infinity,
        h: 0,
        f: Infinity,
        visited: false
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
          }
        }
      })
      
      this.graph.set(waypoint.id, connections)
    })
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
   * Execute A* algorithm
   */
  async execute(): Promise<AStarResult> {
    const startTime = Date.now()
    
    try {
      // Find origin and destination nodes
      const originNode = this.findClosestNode(this.context.origin)
      const destinationNode = this.findClosestNode(this.context.destination)
      
      if (!originNode || !destinationNode) {
        throw new Error('Could not find valid origin or destination nodes')
      }

      // Initialize
      const startNode = this.nodes.get(originNode.id)!
      startNode.g = 0
      startNode.h = this.calculateHeuristic(originNode.coordinate, destinationNode.coordinate)
      startNode.f = startNode.h

      this.openSet.add(originNode.id)
      let iterations = 0
      let exploredNodes = 0

      // Main algorithm loop
      while (this.openSet.size > 0 && iterations < this.config.maxIterations) {
        iterations++
        
        // Find node with lowest f score
        const currentId = this.findLowestFScore()
        if (!currentId) break

        const currentNode = this.nodes.get(currentId)!
        
        // If we reached the destination, we're done
        if (currentId === destinationNode.id) {
          break
        }

        // Move current node from open to closed set
        this.openSet.delete(currentId)
        this.closedSet.add(currentId)
        exploredNodes++

        // Get connections from current node
        const connections = this.graph.get(currentId) || []
        
        // Check each neighbor
        for (const connection of connections) {
          const neighborId = connection.to
          
          // Skip if neighbor is in closed set
          if (this.closedSet.has(neighborId)) continue

          const neighbor = this.nodes.get(neighborId)!
          const tentativeG = currentNode.g + this.calculateConnectionCost(connection)

          // If this path is better than previous ones
          if (tentativeG < neighbor.g) {
            neighbor.previous = currentId
            neighbor.g = tentativeG
            neighbor.h = this.calculateHeuristic(
              this.context.waypoints.find(w => w.id === neighborId)!.coordinate,
              destinationNode.coordinate
            )
            neighbor.f = neighbor.g + neighbor.h

            // Add to open set if not already there
            if (!this.openSet.has(neighborId)) {
              this.openSet.add(neighborId)
            }
          }
        }
      }

      // Reconstruct path
      const path = this.reconstructPath(destinationNode.id)
      
      // Create route result
      const route = await this.createRoute(path, iterations, exploredNodes)
      
      const processingTime = Date.now() - startTime

      return {
        algorithm: 'aStar',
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
          iterations,
          convergence: this.openSet.has(destinationNode.id),
          confidence: this.calculateConfidence(route, iterations, exploredNodes)
        },
        path,
        exploredNodes
      }

    } catch (error) {
      throw new Error(`A* algorithm failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Calculate heuristic value
   */
  private calculateHeuristic(current: Coordinate, goal: Coordinate): number {
    return CalculationUtils.calculateHeuristic(current, goal, this.config.heuristicFunction)
  }

  /**
   * Calculate connection cost for A*
   */
  private calculateConnectionCost(connection: RouteConnection): number {
    // For time optimization, use time as the cost
    if (this.context.preferences.prioritizeTime) {
      return connection.time
    }
    
    // For fuel optimization, use fuel consumption as the cost
    if (this.context.preferences.prioritizeFuel) {
      return connection.fuelConsumption
    }
    
    // For cost optimization, use cost as the cost
    if (this.context.preferences.prioritizeCost) {
      return connection.cost
    }
    
    // Default: use a weighted combination
    const weights = this.context.preferences.algorithmWeights || {
      time: 0.4,
      fuel: 0.3,
      cost: 0.2,
      safety: 0.1
    }
    
    return (
      connection.time * weights.time +
      connection.fuelConsumption * weights.fuel +
      connection.cost * weights.cost +
      (1 - connection.safetyScore) * weights.safety
    )
  }

  /**
   * Find node with lowest f score in open set
   */
  private findLowestFScore(): string | null {
    let lowestF = Infinity
    let lowestNode: string | null = null

    for (const nodeId of this.openSet) {
      const node = this.nodes.get(nodeId)!
      if (node.f < lowestF) {
        lowestF = node.f
        lowestNode = nodeId
      }
    }

    return lowestNode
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
   * Reconstruct path from destination to origin
   */
  private reconstructPath(destinationId: string): string[] {
    const path: string[] = []
    let current: string | undefined = destinationId

    while (current) {
      path.unshift(current)
      current = this.nodes.get(current)?.previous
    }

    return path
  }

  /**
   * Create route from path
   */
  private async createRoute(path: string[], iterations: number, exploredNodes: number): Promise<any> {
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
      id: `astar_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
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
      confidence: this.calculateConfidence({ totalDistance, totalDuration, totalFuelConsumption, totalCost }, iterations, exploredNodes),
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
  private calculateConfidence(route: any, iterations: number, exploredNodes: number): number {
    // Base confidence on algorithm performance and route quality
    const maxIterations = this.config.maxIterations
    const iterationConfidence = Math.max(0.5, 1 - (iterations / maxIterations))
    
    const explorationConfidence = Math.max(0.5, 1 - (exploredNodes / this.context.waypoints.length))
    
    const routeConfidence = Math.min(1.0, 
      (route.totalDistance / 1000) + // Distance factor
      (route.safetyScore) + // Safety factor
      (1 - route.totalCost / 100000) // Cost factor
    ) / 3
    
    return (iterationConfidence + explorationConfidence + routeConfidence) / 3
  }
} 