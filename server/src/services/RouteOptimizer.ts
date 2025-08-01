import {
  OptimizationContext,
  OptimizationResult,
  AlgorithmType,
  RouteComparison,
  OptimizationError,
  RouteOptimizationRequest,
  RouteOptimizationResponse,
  OptimizedRoute,
  Coordinate,
  AircraftSpecs,
  WeatherCondition,
  OptimizationConstraints,
  OptimizationPreferences,
  RouteNode
} from '../types/optimization'
import { DijkstraAlgorithm } from '../algorithms/DijkstraAlgorithm'
import { AStarAlgorithm } from '../algorithms/AStarAlgorithm'
import { GeneticAlgorithm } from '../algorithms/GeneticAlgorithm'
import { AntColonyAlgorithm } from '../algorithms/AntColonyAlgorithm'
import { CalculationUtils } from '../utils/calculations'

export class RouteOptimizer {
  private context: OptimizationContext
  private algorithms: Map<AlgorithmType, any>
  private defaultConfig: any

  constructor() {
    this.algorithms = new Map()
    this.defaultConfig = {
      dijkstra: {
        maxIterations: 1000,
        weightFunction: 'distance'
      },
      aStar: {
        heuristicFunction: 'greatCircle',
        maxIterations: 1000
      },
      genetic: {
        populationSize: 50,
        generations: 100,
        mutationRate: 0.1,
        crossoverRate: 0.8,
        eliteSize: 5
      },
      antColony: {
        antCount: 30,
        iterations: 50,
        evaporationRate: 0.1,
        alpha: 1.0,
        beta: 2.0
      }
    }
  }

  /**
   * Main optimization method
   */
  async optimizeRoute(request: RouteOptimizationRequest): Promise<RouteOptimizationResponse> {
    try {
      // Build optimization context
      this.context = await this.buildOptimizationContext(request)
      
      // Generate waypoints
      await this.generateWaypoints()
      
      // Determine which algorithms to run based on preferences
      const algorithmsToRun = this.determineAlgorithms(request.preferences)
      
      // Run optimization algorithms
      const results = await this.runAlgorithms(algorithmsToRun)
      
      // Compare and rank results
      const comparisons = this.compareResults(results)
      
      // Determine best routes for different criteria
      const bestRoutes = this.determineBestRoutes(results)
      
      // Create response
      const response: RouteOptimizationResponse = {
        routes: results.map(result => result.route),
        comparison: {
          bestTime: bestRoutes.bestTime,
          bestFuel: bestRoutes.bestFuel,
          bestCost: bestRoutes.bestCost,
          recommended: bestRoutes.recommended
        },
        metadata: {
          algorithmsUsed: algorithmsToRun,
          processingTime: this.calculateTotalProcessingTime(results),
          weatherDataPoints: this.context.weatherData.length,
          restrictionsApplied: this.getAppliedRestrictions()
        }
      }
      
      return response
      
    } catch (error) {
      throw new Error(`Route optimization failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Build optimization context from request
   */
  private async buildOptimizationContext(request: RouteOptimizationRequest): Promise<OptimizationContext> {
    // Get aircraft specifications
    const aircraft = await this.getAircraftSpecs(request.aircraftId)
    
    // Get weather data
    const weatherData = await this.getWeatherData(request.origin, request.destination)
    
    // Build constraints
    const constraints = this.buildConstraints(request.preferences)
    
    // Build preferences
    const preferences = this.buildPreferences(request.preferences)
    
    // Get restricted areas
    const restrictedAreas = await this.getRestrictedAreas()
    
    // Get air traffic data
    const airTrafficData = await this.getAirTrafficData()

    return {
      origin: await this.getAirportCoordinates(request.origin),
      destination: await this.getAirportCoordinates(request.destination),
      aircraft,
      weatherData,
      constraints,
      preferences,
      waypoints: [], // Will be populated later
      airTrafficData,
      restrictedAreas
    }
  }

  /**
   * Generate waypoints for optimization
   */
  private async generateWaypoints(): Promise<void> {
    const waypoints: RouteNode[] = []
    
    // Add origin and destination as waypoints
    waypoints.push({
      id: 'origin',
      coordinate: this.context.origin,
      connections: [],
      weather: this.getWeatherAtCoordinate(this.context.origin),
      airTrafficDensity: this.context.airTrafficData?.get('origin') || 0,
      restricted: this.isCoordinateRestricted(this.context.origin)
    })
    
    waypoints.push({
      id: 'destination',
      coordinate: this.context.destination,
      connections: [],
      weather: this.getWeatherAtCoordinate(this.context.destination),
      airTrafficDensity: this.context.airTrafficData?.get('destination') || 0,
      restricted: this.isCoordinateRestricted(this.context.destination)
    })
    
    // Generate intermediate waypoints
    const intermediateWaypoints = CalculationUtils.generateWaypoints(
      this.context.origin,
      this.context.destination,
      10, // Number of intermediate points
      this.context
    )
    
    intermediateWaypoints.forEach((coord, index) => {
      waypoints.push({
        id: `waypoint_${index}`,
        coordinate: coord,
        connections: [],
        weather: this.getWeatherAtCoordinate(coord),
        airTrafficDensity: this.context.airTrafficData?.get(`waypoint_${index}`) || 0,
        restricted: this.isCoordinateRestricted(coord)
      })
    })
    
    this.context.waypoints = waypoints
  }

  /**
   * Determine which algorithms to run based on preferences
   */
  private determineAlgorithms(preferences: any): AlgorithmType[] {
    const algorithms: AlgorithmType[] = []
    
    // Always include Dijkstra for baseline
    algorithms.push('dijkstra')
    
    // Add algorithms based on preferences
    if (preferences.prioritizeTime) {
      algorithms.push('aStar')
    }
    
    if (preferences.prioritizeFuel) {
      algorithms.push('antColony')
    }
    
    if (preferences.prioritizeCost || preferences.balanceAll) {
      algorithms.push('genetic')
    }
    
    // If no specific preference, run all algorithms
    if (algorithms.length === 1) {
      algorithms.push('aStar', 'genetic', 'antColony')
    }
    
    return algorithms
  }

  /**
   * Run optimization algorithms
   */
  private async runAlgorithms(algorithms: AlgorithmType[]): Promise<OptimizationResult[]> {
    const results: OptimizationResult[] = []
    
    for (const algorithmType of algorithms) {
      try {
        const algorithm = this.createAlgorithm(algorithmType)
        const result = await algorithm.execute()
        results.push(result)
      } catch (error) {
        console.error(`Algorithm ${algorithmType} failed:`, error)
        // Continue with other algorithms
      }
    }
    
    return results
  }

  /**
   * Create algorithm instance
   */
  private createAlgorithm(algorithmType: AlgorithmType): any {
    const config = this.defaultConfig[algorithmType] || {}
    
    switch (algorithmType) {
      case 'dijkstra':
        return new DijkstraAlgorithm(this.context, config)
      case 'aStar':
        return new AStarAlgorithm(this.context, config)
      case 'genetic':
        return new GeneticAlgorithm(this.context, config)
      case 'antColony':
        return new AntColonyAlgorithm(this.context, config)
      default:
        throw new Error(`Unknown algorithm type: ${algorithmType}`)
    }
  }

  /**
   * Compare optimization results
   */
  private compareResults(results: OptimizationResult[]): RouteComparison[] {
    return results.map(result => {
      const metrics = {
        time: result.route.totalDuration,
        fuel: result.route.totalFuelConsumption,
        cost: result.route.totalCost,
        safety: result.route.safetyScore,
        distance: result.route.totalDistance,
        waypoints: result.route.waypoints.length,
        complexity: this.calculateComplexity(result.route)
      }
      
      return {
        algorithm: result.algorithm,
        metrics,
        ranking: 0, // Will be calculated below
        recommendation: false,
        tradeoffs: this.identifyTradeoffs(result, results)
      }
    }).sort((a, b) => b.metrics.safety - a.metrics.safety) // Sort by safety first
  }

  /**
   * Determine best routes for different criteria
   */
  private determineBestRoutes(results: OptimizationResult[]): {
    bestTime: string
    bestFuel: string
    bestCost: string
    recommended: string
  } {
    let bestTime = results[0].algorithm
    let bestFuel = results[0].algorithm
    let bestCost = results[0].algorithm
    let recommended = results[0].algorithm
    
    let minTime = results[0].route.totalDuration
    let minFuel = results[0].route.totalFuelConsumption
    let minCost = results[0].route.totalCost
    let maxScore = results[0].scores.overall
    
    for (const result of results) {
      if (result.route.totalDuration < minTime) {
        minTime = result.route.totalDuration
        bestTime = result.algorithm
      }
      
      if (result.route.totalFuelConsumption < minFuel) {
        minFuel = result.route.totalFuelConsumption
        bestFuel = result.algorithm
      }
      
      if (result.route.totalCost < minCost) {
        minCost = result.route.totalCost
        bestCost = result.algorithm
      }
      
      if (result.scores.overall > maxScore) {
        maxScore = result.scores.overall
        recommended = result.algorithm
      }
    }
    
    return { bestTime, bestFuel, bestCost, recommended }
  }

  /**
   * Calculate total processing time
   */
  private calculateTotalProcessingTime(results: OptimizationResult[]): number {
    return results.reduce((total, result) => total + result.metadata.processingTime, 0)
  }

  /**
   * Get applied restrictions
   */
  private getAppliedRestrictions(): string[] {
    const restrictions: string[] = []
    
    if (this.context.constraints.avoidWeather) {
      restrictions.push('Weather avoidance')
    }
    
    if (this.context.constraints.avoidRestrictedAreas) {
      restrictions.push('Restricted areas avoidance')
    }
    
    if (this.context.constraints.preferDirect) {
      restrictions.push('Direct route preference')
    }
    
    if (this.context.constraints.maxDistance) {
      restrictions.push(`Max distance: ${this.context.constraints.maxDistance}km`)
    }
    
    if (this.context.constraints.maxDuration) {
      restrictions.push(`Max duration: ${this.context.constraints.maxDuration}h`)
    }
    
    return restrictions
  }

  /**
   * Calculate route complexity
   */
  private calculateComplexity(route: OptimizedRoute): number {
    const waypointCount = route.waypoints.length
    const distanceFactor = route.totalDistance / 1000
    const weatherFactor = route.weatherConditions.length / waypointCount
    
    return (waypointCount * 0.3 + distanceFactor * 0.4 + weatherFactor * 0.3) / 3
  }

  /**
   * Identify tradeoffs for a route
   */
  private identifyTradeoffs(result: OptimizationResult, allResults: OptimizationResult[]): string[] {
    const tradeoffs: string[] = []
    
    // Compare with other results
    for (const other of allResults) {
      if (other.algorithm === result.algorithm) continue
      
      if (result.route.totalDuration > other.route.totalDuration * 1.1) {
        tradeoffs.push(`Slower than ${other.algorithm}`)
      }
      
      if (result.route.totalFuelConsumption > other.route.totalFuelConsumption * 1.1) {
        tradeoffs.push(`Higher fuel consumption than ${other.algorithm}`)
      }
      
      if (result.route.totalCost > other.route.totalCost * 1.1) {
        tradeoffs.push(`More expensive than ${other.algorithm}`)
      }
    }
    
    return tradeoffs
  }

  // Mock data methods (in real implementation, these would fetch from databases/APIs)
  
  private async getAircraftSpecs(aircraftId?: string): Promise<AircraftSpecs> {
    // Mock aircraft data
    return {
      id: aircraftId || 'default_aircraft',
      type: 'Commercial',
      manufacturer: 'Boeing',
      model: '777-300ER',
      maxRange: 14680,
      maxAltitude: 13100,
      fuelCapacity: 181280,
      cruiseSpeed: 892,
      fuelConsumption: 2.5,
      maxPayload: 77500,
      operatingCost: 15000,
      maintenanceCost: 5000
    }
  }

  private async getWeatherData(origin: string, destination: string): Promise<WeatherCondition[]> {
    // Mock weather data
    return [
      {
        latitude: 40.6413,
        longitude: -73.7781,
        temperature: 15,
        windSpeed: 20,
        windDirection: 0,
        visibility: 10000,
        conditions: 'clear',
        severity: 'low'
      },
      {
        latitude: 51.4700,
        longitude: -0.4543,
        temperature: 12,
        windSpeed: 15,
        windDirection: 180,
        visibility: 8000,
        conditions: 'cloudy',
        severity: 'low'
      }
    ]
  }

  private async getAirportCoordinates(airportCode: string): Promise<Coordinate> {
    // Mock airport coordinates
    const airports: Record<string, Coordinate> = {
      'JFK': { latitude: 40.6413, longitude: -73.7781 },
      'LHR': { latitude: 51.4700, longitude: -0.4543 },
      'CDG': { latitude: 49.0097, longitude: 2.5479 },
      'FRA': { latitude: 50.0379, longitude: 8.5622 }
    }
    
    return airports[airportCode] || { latitude: 0, longitude: 0 }
  }

  private buildConstraints(preferences: any): OptimizationConstraints {
    return {
      maxDistance: preferences.maxDistance,
      maxDuration: preferences.maxDuration,
      maxCost: preferences.maxCost,
      avoidWeather: preferences.avoidWeather,
      avoidRestrictedAreas: true,
      preferDirect: preferences.preferDirect,
      requiredWaypoints: preferences.requiredWaypoints,
      avoidRegions: preferences.avoidRegions
    }
  }

  private buildPreferences(preferences: any): OptimizationPreferences {
    return {
      prioritizeTime: preferences.prioritizeTime,
      prioritizeFuel: preferences.prioritizeFuel,
      prioritizeCost: preferences.prioritizeCost,
      prioritizeSafety: preferences.prioritizeSafety,
      balanceAll: preferences.balanceAll,
      algorithmWeights: preferences.algorithmWeights
    }
  }

  private async getRestrictedAreas(): Promise<Array<{ center: Coordinate; radius: number; type: string }>> {
    // Mock restricted areas
    return [
      {
        center: { latitude: 45.0, longitude: -75.0 },
        radius: 500,
        type: 'military'
      }
    ]
  }

  private async getAirTrafficData(): Promise<Map<string, number>> {
    // Mock air traffic data
    const trafficData = new Map<string, number>()
    trafficData.set('origin', 0.3)
    trafficData.set('destination', 0.7)
    return trafficData
  }

  private getWeatherAtCoordinate(coordinate: Coordinate): WeatherCondition | undefined {
    // Find closest weather data point
    let closest: WeatherCondition | undefined
    let minDistance = Infinity
    
    for (const weather of this.context.weatherData) {
      const distance = CalculationUtils.calculateGreatCircleDistance(coordinate, weather)
      if (distance < minDistance) {
        minDistance = distance
        closest = weather
      }
    }
    
    return closest
  }

  private isCoordinateRestricted(coordinate: Coordinate): boolean {
    if (!this.context.restrictedAreas) return false
    
    return this.context.restrictedAreas.some(area => {
      const distance = CalculationUtils.calculateGreatCircleDistance(coordinate, area.center)
      return distance <= area.radius
    })
  }
} 