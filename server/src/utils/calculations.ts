import { Coordinate, WeatherCondition, RouteConnection, OptimizationContext } from '../types/optimization'

export class CalculationUtils {
  private static readonly EARTH_RADIUS = 6371 // km
  private static readonly DEG_TO_RAD = Math.PI / 180

  /**
   * Calculate great circle distance between two coordinates
   */
  static calculateGreatCircleDistance(coord1: Coordinate, coord2: Coordinate): number {
    const lat1 = coord1.latitude * this.DEG_TO_RAD
    const lat2 = coord2.latitude * this.DEG_TO_RAD
    const dLat = (coord2.latitude - coord1.latitude) * this.DEG_TO_RAD
    const dLon = (coord2.longitude - coord1.longitude) * this.DEG_TO_RAD

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return this.EARTH_RADIUS * c
  }

  /**
   * Calculate Euclidean distance (for heuristic purposes)
   */
  static calculateEuclideanDistance(coord1: Coordinate, coord2: Coordinate): number {
    const dLat = coord2.latitude - coord1.latitude
    const dLon = coord2.longitude - coord1.longitude
    return Math.sqrt(dLat * dLat + dLon * dLon) * 111 // Approximate km conversion
  }

  /**
   * Calculate Manhattan distance
   */
  static calculateManhattanDistance(coord1: Coordinate, coord2: Coordinate): number {
    const dLat = Math.abs(coord2.latitude - coord1.latitude)
    const dLon = Math.abs(coord2.longitude - coord1.longitude)
    return (dLat + dLon) * 111 // Approximate km conversion
  }

  /**
   * Calculate flight duration based on distance and aircraft speed
   */
  static calculateFlightDuration(distance: number, speed: number, weatherImpact: number = 1): number {
    return (distance / speed) / weatherImpact
  }

  /**
   * Calculate fuel consumption based on distance and aircraft specs
   */
  static calculateFuelConsumption(
    distance: number,
    baseConsumption: number,
    weatherImpact: number = 1,
    altitude: number = 10000
  ): number {
    // Altitude factor: higher altitude = lower fuel consumption
    const altitudeFactor = Math.max(0.8, 1 - (altitude - 10000) / 50000)
    
    // Weather impact factor
    const weatherFactor = Math.max(0.7, weatherImpact)
    
    return distance * baseConsumption * weatherFactor / altitudeFactor
  }

  /**
   * Calculate flight cost
   */
  static calculateFlightCost(
    distance: number,
    fuelConsumption: number,
    duration: number,
    aircraft: any
  ): number {
    const fuelCost = fuelConsumption * 0.8 // $0.80 per kg
    const crewCost = duration * 200 // $200 per hour
    const maintenanceCost = distance * 0.05 // $0.05 per km
    const operationalCost = duration * 300 // $300 per hour
    
    return fuelCost + crewCost + maintenanceCost + operationalCost
  }

  /**
   * Calculate weather impact factor
   */
  static calculateWeatherImpact(weather: WeatherCondition): number {
    let impact = 1.0

    // Wind impact
    if (weather.windSpeed > 50) {
      impact *= 0.9 // Headwinds slow down
    } else if (weather.windSpeed < 20) {
      impact *= 1.1 // Tailwinds speed up
    }

    // Visibility impact
    if (weather.visibility < 5000) {
      impact *= 0.95 // Poor visibility requires slower speeds
    }

    // Turbulence impact
    if (weather.turbulence && weather.turbulence > 0.5) {
      impact *= 0.9 // Turbulence reduces efficiency
    }

    // Icing impact
    if (weather.icing) {
      impact *= 0.8 // Icing significantly reduces efficiency
    }

    return Math.max(0.5, Math.min(1.5, impact)) // Clamp between 0.5 and 1.5
  }

  /**
   * Calculate air traffic impact
   */
  static calculateAirTrafficImpact(density: number): number {
    if (density < 0.3) return 1.0 // Low traffic
    if (density < 0.7) return 0.95 // Medium traffic
    return 0.9 // High traffic
  }

  /**
   * Calculate safety score
   */
  static calculateSafetyScore(
    weather: WeatherCondition,
    airTrafficDensity: number,
    restricted: boolean
  ): number {
    let score = 1.0

    // Weather safety
    if (weather.severity === 'high') score *= 0.7
    else if (weather.severity === 'medium') score *= 0.85
    else score *= 1.0

    // Air traffic safety
    if (airTrafficDensity > 0.8) score *= 0.8
    else if (airTrafficDensity > 0.5) score *= 0.9
    else score *= 1.0

    // Restricted area penalty
    if (restricted) score *= 0.5

    return Math.max(0.1, Math.min(1.0, score))
  }

  /**
   * Calculate connection weight for Dijkstra's algorithm
   */
  static calculateConnectionWeight(
    connection: RouteConnection,
    context: OptimizationContext,
    weightType: 'distance' | 'time' | 'cost' | 'fuel' | 'custom' = 'distance'
  ): number {
    switch (weightType) {
      case 'distance':
        return connection.distance
      case 'time':
        return connection.time
      case 'cost':
        return connection.cost
      case 'fuel':
        return connection.fuelConsumption
      case 'custom':
        // Custom weighted combination
        const weights = context.preferences.algorithmWeights || {
          time: 0.25,
          fuel: 0.25,
          cost: 0.25,
          safety: 0.25
        }
        return (
          connection.time * weights.time +
          connection.fuelConsumption * weights.fuel +
          connection.cost * weights.cost +
          (1 - connection.safetyScore) * weights.safety
        )
      default:
        return connection.distance
    }
  }

  /**
   * Calculate heuristic for A* algorithm
   */
  static calculateHeuristic(
    current: Coordinate,
    goal: Coordinate,
    heuristicType: 'euclidean' | 'manhattan' | 'greatCircle' | 'custom' = 'greatCircle'
  ): number {
    switch (heuristicType) {
      case 'euclidean':
        return this.calculateEuclideanDistance(current, goal)
      case 'manhattan':
        return this.calculateManhattanDistance(current, goal)
      case 'greatCircle':
        return this.calculateGreatCircleDistance(current, goal)
      case 'custom':
        // Custom heuristic combining multiple factors
        const greatCircle = this.calculateGreatCircleDistance(current, goal)
        const euclidean = this.calculateEuclideanDistance(current, goal)
        return (greatCircle + euclidean) / 2
      default:
        return this.calculateGreatCircleDistance(current, goal)
    }
  }

  /**
   * Check if coordinate is within restricted area
   */
  static isInRestrictedArea(
    coordinate: Coordinate,
    restrictedAreas: Array<{ center: Coordinate; radius: number; type: string }>
  ): boolean {
    return restrictedAreas.some(area => {
      const distance = this.calculateGreatCircleDistance(coordinate, area.center)
      return distance <= area.radius
    })
  }

  /**
   * Generate waypoints along a route
   */
  static generateWaypoints(
    start: Coordinate,
    end: Coordinate,
    numPoints: number,
    context: OptimizationContext
  ): Coordinate[] {
    const waypoints: Coordinate[] = []
    
    for (let i = 0; i <= numPoints; i++) {
      const t = i / numPoints
      const lat = start.latitude + (end.latitude - start.latitude) * t
      const lon = start.longitude + (end.longitude - start.longitude) * t
      
      // Add some randomness to avoid restricted areas
      const randomLat = lat + (Math.random() - 0.5) * 0.1
      const randomLon = lon + (Math.random() - 0.5) * 0.1
      
      const waypoint: Coordinate = {
        latitude: randomLat,
        longitude: randomLon,
        altitude: 10000 + Math.random() * 2000
      }

      // Check if waypoint is in restricted area
      if (context.restrictedAreas && this.isInRestrictedArea(waypoint, context.restrictedAreas)) {
        // Try to find alternative nearby point
        const alternative = this.findAlternativeWaypoint(waypoint, context.restrictedAreas)
        if (alternative) {
          waypoints.push(alternative)
        }
      } else {
        waypoints.push(waypoint)
      }
    }
    
    return waypoints
  }

  /**
   * Find alternative waypoint outside restricted areas
   */
  private static findAlternativeWaypoint(
    original: Coordinate,
    restrictedAreas: Array<{ center: Coordinate; radius: number; type: string }>,
    maxAttempts: number = 10
  ): Coordinate | null {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const offset = (attempt + 1) * 0.05 // Increasing offset
      const alternatives = [
        { lat: original.latitude + offset, lon: original.longitude },
        { lat: original.latitude - offset, lon: original.longitude },
        { lat: original.latitude, lon: original.longitude + offset },
        { lat: original.latitude, lon: original.longitude - offset }
      ]

      for (const alt of alternatives) {
        const candidate: Coordinate = {
          latitude: alt.lat,
          longitude: alt.lon,
          altitude: original.altitude
        }

        if (!this.isInRestrictedArea(candidate, restrictedAreas)) {
          return candidate
        }
      }
    }
    
    return null
  }

  /**
   * Calculate route efficiency metrics
   */
  static calculateEfficiencyMetrics(
    route: any,
    context: OptimizationContext
  ): {
    fuelEfficiency: number
    timeEfficiency: number
    costEfficiency: number
    safetyScore: number
  } {
    const fuelEfficiency = route.totalDistance / route.totalFuelConsumption
    const timeEfficiency = route.totalDistance / route.totalDuration
    const costEfficiency = route.totalDistance / route.totalCost
    
    // Calculate overall safety score
    const safetyScores = route.waypoints.map((wp: any) => 
      wp.weatherConditions ? this.calculateSafetyScore(
        wp.weatherConditions,
        wp.airTrafficDensity || 0,
        wp.restricted || false
      ) : 1.0
    )
    const safetyScore = safetyScores.reduce((sum: number, score: number) => sum + score, 0) / safetyScores.length

    return {
      fuelEfficiency,
      timeEfficiency,
      costEfficiency,
      safetyScore
    }
  }

  /**
   * Normalize scores for comparison
   */
  static normalizeScores(scores: number[]): number[] {
    const min = Math.min(...scores)
    const max = Math.max(...scores)
    const range = max - min
    
    if (range === 0) return scores.map(() => 1)
    
    return scores.map(score => (score - min) / range)
  }

  /**
   * Calculate weighted score
   */
  static calculateWeightedScore(
    scores: { time: number; fuel: number; cost: number; safety: number },
    weights: { time: number; fuel: number; cost: number; safety: number }
  ): number {
    return (
      scores.time * weights.time +
      scores.fuel * weights.fuel +
      scores.cost * weights.cost +
      scores.safety * weights.safety
    )
  }
} 