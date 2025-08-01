import { PrismaClient } from '@prisma/client'
import {
  RouteOptimizationRequest,
  OptimizedRoute,
  OptimizationPreferences,
  Waypoint,
  WeatherCondition,
  RouteOptimizationResponse
} from '../types/route'
import { RouteOptimizer } from './RouteOptimizer'

const prisma = new PrismaClient()

export class RouteOptimizationService {
  private routeOptimizer: RouteOptimizer

  constructor() {
    this.routeOptimizer = new RouteOptimizer()
  }
  private readonly EARTH_RADIUS = 6371 // km
  private readonly DEFAULT_CRUISE_SPEED = 850 // km/h
  private readonly DEFAULT_FUEL_CONSUMPTION = 2.5 // kg/km
  private readonly DEFAULT_COST_PER_KM = 0.15 // USD/km

  /**
   * Main route optimization method that uses advanced algorithms
   */
  async optimizeRoute(request: RouteOptimizationRequest): Promise<RouteOptimizationResponse> {
    try {
      // Validate airports exist
      const [origin, destination] = await Promise.all([
        this.getAirportByCode(request.origin),
        this.getAirportByCode(request.destination)
      ])

      if (!origin || !destination) {
        throw new Error('Invalid airport codes provided')
      }

      // Use the new RouteOptimizer with advanced algorithms
      return await this.routeOptimizer.optimizeRoute(request)

    } catch (error) {
      console.error('Route optimization error:', error)
      throw error
    }
  }

  /**
   * Great Circle optimization - shortest distance route
   */
  private async greatCircleOptimization(
    origin: any,
    destination: any,
    aircraft: any,
    preferences: OptimizationPreferences,
    weatherData: WeatherCondition[]
  ): Promise<Omit<OptimizedRoute, 'id' | 'algorithm' | 'createdAt'>> {
    const distance = this.calculateGreatCircleDistance(origin, destination)
    const waypoints = this.generateGreatCircleWaypoints(origin, destination, 10)
    
    const duration = this.calculateFlightDuration(distance, aircraft.cruiseSpeed)
    const fuelConsumption = this.calculateFuelConsumption(distance, aircraft.fuelConsumption)
    const cost = this.calculateFlightCost(distance, fuelConsumption, duration)

    return {
      origin,
      destination,
      waypoints,
      totalDistance: distance,
      totalDuration: duration,
      totalFuelConsumption: fuelConsumption,
      totalCost: cost,
      fuelEfficiency: this.calculateFuelEfficiency(fuelConsumption, distance),
      timeEfficiency: this.calculateTimeEfficiency(duration, distance),
      costEfficiency: this.calculateCostEfficiency(cost, distance),
      weatherConditions: this.getWeatherConditionsForWaypoints(waypoints, weatherData),
      restrictions: this.getRouteRestrictions(waypoints, preferences),
      confidence: 0.95
    }
  }

  /**
   * Fuel-efficient optimization - minimizes fuel consumption
   */
  private async fuelEfficientOptimization(
    origin: any,
    destination: any,
    aircraft: any,
    preferences: OptimizationPreferences,
    weatherData: WeatherCondition[]
  ): Promise<Omit<OptimizedRoute, 'id' | 'algorithm' | 'createdAt'>> {
    // Find route with favorable winds and optimal altitude
    const waypoints = this.generateFuelEfficientWaypoints(origin, destination, weatherData)
    const distance = this.calculateTotalDistance(waypoints)
    
    const duration = this.calculateFlightDuration(distance, aircraft.cruiseSpeed)
    const fuelConsumption = this.calculateFuelConsumptionWithWeather(distance, aircraft.fuelConsumption, weatherData)
    const cost = this.calculateFlightCost(distance, fuelConsumption, duration)

    return {
      origin,
      destination,
      waypoints,
      totalDistance: distance,
      totalDuration: duration,
      totalFuelConsumption: fuelConsumption,
      totalCost: cost,
      fuelEfficiency: this.calculateFuelEfficiency(fuelConsumption, distance),
      timeEfficiency: this.calculateTimeEfficiency(duration, distance),
      costEfficiency: this.calculateCostEfficiency(cost, distance),
      weatherConditions: this.getWeatherConditionsForWaypoints(waypoints, weatherData),
      restrictions: this.getRouteRestrictions(waypoints, preferences),
      confidence: 0.88
    }
  }

  /**
   * Time-efficient optimization - minimizes flight time
   */
  private async timeEfficientOptimization(
    origin: any,
    destination: any,
    aircraft: any,
    preferences: OptimizationPreferences,
    weatherData: WeatherCondition[]
  ): Promise<Omit<OptimizedRoute, 'id' | 'algorithm' | 'createdAt'>> {
    // Find route with tailwinds and optimal speed
    const waypoints = this.generateTimeEfficientWaypoints(origin, destination, weatherData)
    const distance = this.calculateTotalDistance(waypoints)
    
    const duration = this.calculateFlightDurationWithWeather(distance, aircraft.cruiseSpeed, weatherData)
    const fuelConsumption = this.calculateFuelConsumption(distance, aircraft.fuelConsumption)
    const cost = this.calculateFlightCost(distance, fuelConsumption, duration)

    return {
      origin,
      destination,
      waypoints,
      totalDistance: distance,
      totalDuration: duration,
      totalFuelConsumption: fuelConsumption,
      totalCost: cost,
      fuelEfficiency: this.calculateFuelEfficiency(fuelConsumption, distance),
      timeEfficiency: this.calculateTimeEfficiency(duration, distance),
      costEfficiency: this.calculateCostEfficiency(cost, distance),
      weatherConditions: this.getWeatherConditionsForWaypoints(waypoints, weatherData),
      restrictions: this.getRouteRestrictions(waypoints, preferences),
      confidence: 0.92
    }
  }

  /**
   * Cost-efficient optimization - minimizes total cost
   */
  private async costEfficientOptimization(
    origin: any,
    destination: any,
    aircraft: any,
    preferences: OptimizationPreferences,
    weatherData: WeatherCondition[]
  ): Promise<Omit<OptimizedRoute, 'id' | 'algorithm' | 'createdAt'>> {
    // Balance fuel, time, and operational costs
    const waypoints = this.generateCostEfficientWaypoints(origin, destination, weatherData)
    const distance = this.calculateTotalDistance(waypoints)
    
    const duration = this.calculateFlightDuration(distance, aircraft.cruiseSpeed)
    const fuelConsumption = this.calculateFuelConsumption(distance, aircraft.fuelConsumption)
    const cost = this.calculateOptimizedFlightCost(distance, fuelConsumption, duration, aircraft)

    return {
      origin,
      destination,
      waypoints,
      totalDistance: distance,
      totalDuration: duration,
      totalFuelConsumption: fuelConsumption,
      totalCost: cost,
      fuelEfficiency: this.calculateFuelEfficiency(fuelConsumption, distance),
      timeEfficiency: this.calculateTimeEfficiency(duration, distance),
      costEfficiency: this.calculateCostEfficiency(cost, distance),
      weatherConditions: this.getWeatherConditionsForWaypoints(waypoints, weatherData),
      restrictions: this.getRouteRestrictions(waypoints, preferences),
      confidence: 0.90
    }
  }

  // Helper methods
  private calculateGreatCircleDistance(origin: any, destination: any): number {
    const lat1 = origin.latitude * Math.PI / 180
    const lat2 = destination.latitude * Math.PI / 180
    const dLat = (destination.latitude - origin.latitude) * Math.PI / 180
    const dLon = (destination.longitude - origin.longitude) * Math.PI / 180

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return this.EARTH_RADIUS * c
  }

  private generateGreatCircleWaypoints(origin: any, destination: any, numPoints: number): Waypoint[] {
    const waypoints: Waypoint[] = []
    
    for (let i = 0; i <= numPoints; i++) {
      const t = i / numPoints
      const lat = origin.latitude + (destination.latitude - origin.latitude) * t
      const lon = origin.longitude + (destination.longitude - origin.longitude) * t
      
      waypoints.push({
        latitude: lat,
        longitude: lon,
        altitude: 10000 + Math.random() * 2000, // Random altitude between 10-12km
        timestamp: new Date(Date.now() + i * 3600000).toISOString(), // 1 hour intervals
        distance: this.calculateGreatCircleDistance(origin, { latitude: lat, longitude: lon }),
        fuelRemaining: 100 - (i / numPoints) * 20 // Decreasing fuel
      })
    }
    
    return waypoints
  }

  private generateFuelEfficientWaypoints(origin: any, destination: any, weatherData: WeatherCondition[]): Waypoint[] {
    // Implement fuel-efficient waypoint generation
    // This would consider wind patterns, altitude optimization, etc.
    return this.generateGreatCircleWaypoints(origin, destination, 12)
  }

  private generateTimeEfficientWaypoints(origin: any, destination: any, weatherData: WeatherCondition[]): Waypoint[] {
    // Implement time-efficient waypoint generation
    // This would consider jet streams, tailwinds, etc.
    return this.generateGreatCircleWaypoints(origin, destination, 8)
  }

  private generateCostEfficientWaypoints(origin: any, destination: any, weatherData: WeatherCondition[]): Waypoint[] {
    // Implement cost-efficient waypoint generation
    // This would balance multiple factors
    return this.generateGreatCircleWaypoints(origin, destination, 10)
  }

  private calculateFlightDuration(distance: number, speed: number): number {
    return distance / speed
  }

  private calculateFlightDurationWithWeather(distance: number, speed: number, weatherData: WeatherCondition[]): number {
    // Adjust speed based on weather conditions
    const weatherFactor = this.calculateWeatherFactor(weatherData)
    return distance / (speed * weatherFactor)
  }

  private calculateFuelConsumption(distance: number, consumptionRate: number): number {
    return distance * consumptionRate
  }

  private calculateFuelConsumptionWithWeather(distance: number, consumptionRate: number, weatherData: WeatherCondition[]): number {
    const weatherFactor = this.calculateWeatherFactor(weatherData)
    return distance * consumptionRate * weatherFactor
  }

  private calculateFlightCost(distance: number, fuelConsumption: number, duration: number): number {
    const fuelCost = fuelConsumption * 0.8 // $0.80 per kg
    const timeCost = duration * 500 // $500 per hour
    const distanceCost = distance * this.DEFAULT_COST_PER_KM
    return fuelCost + timeCost + distanceCost
  }

  private calculateOptimizedFlightCost(distance: number, fuelConsumption: number, duration: number, aircraft: any): number {
    // More sophisticated cost calculation
    const fuelCost = fuelConsumption * 0.8
    const crewCost = duration * 200
    const maintenanceCost = distance * 0.05
    const operationalCost = duration * 300
    return fuelCost + crewCost + maintenanceCost + operationalCost
  }

  private calculateFuelEfficiency(fuelConsumption: number, distance: number): number {
    return (distance / fuelConsumption) * 100 // km per kg
  }

  private calculateTimeEfficiency(duration: number, distance: number): number {
    return (distance / duration) * 100 // km per hour
  }

  private calculateCostEfficiency(cost: number, distance: number): number {
    return (distance / cost) * 100 // km per dollar
  }

  private calculateWeatherFactor(weatherData: WeatherCondition[]): number {
    if (weatherData.length === 0) return 1.0
    
    const avgWindSpeed = weatherData.reduce((sum, w) => sum + w.windSpeed, 0) / weatherData.length
    const avgVisibility = weatherData.reduce((sum, w) => sum + w.visibility, 0) / weatherData.length
    
    // Wind factor: headwinds slow down, tailwinds speed up
    const windFactor = avgWindSpeed > 50 ? 0.9 : 1.0
    // Visibility factor: poor visibility may require slower speeds
    const visibilityFactor = avgVisibility < 5000 ? 0.95 : 1.0
    
    return windFactor * visibilityFactor
  }

  private getWeatherConditionsForWaypoints(waypoints: Waypoint[], weatherData: WeatherCondition[]): WeatherCondition[] {
    // Match weather data to waypoints based on proximity
    return waypoints.map(waypoint => {
      const nearestWeather = weatherData.find(w => 
        this.calculateGreatCircleDistance(
          { latitude: waypoint.latitude, longitude: waypoint.longitude },
          { latitude: w.latitude, longitude: w.longitude }
        ) < 100 // Within 100km
      )
      
      return nearestWeather || {
        latitude: waypoint.latitude,
        longitude: waypoint.longitude,
        temperature: 15,
        windSpeed: 20,
        windDirection: 0,
        visibility: 10000,
        conditions: 'clear',
        severity: 'low' as const
      }
    })
  }

  private getRouteRestrictions(waypoints: Waypoint[], preferences: OptimizationPreferences): string[] {
    const restrictions: string[] = []
    
    if (preferences.avoidWeather) {
      restrictions.push('Weather avoidance enabled')
    }
    
    if (preferences.preferDirect) {
      restrictions.push('Direct route preference')
    }
    
    if (preferences.maxDistance) {
      restrictions.push(`Maximum distance: ${preferences.maxDistance}km`)
    }
    
    return restrictions
  }

  private getAppliedRestrictions(preferences: OptimizationPreferences): string[] {
    const applied: string[] = []
    
    Object.entries(preferences).forEach(([key, value]) => {
      if (value !== undefined && value !== false) {
        applied.push(`${key}: ${value}`)
      }
    })
    
    return applied
  }

  private compareRoutes(routes: OptimizedRoute[]): any {
    if (routes.length === 0) return {}

    const bestTime = routes.reduce((best, current) => 
      current.totalDuration < best.totalDuration ? current : best
    ).algorithm

    const bestFuel = routes.reduce((best, current) => 
      current.totalFuelConsumption < best.totalFuelConsumption ? current : best
    ).algorithm

    const bestCost = routes.reduce((best, current) => 
      current.totalCost < best.totalCost ? current : best
    ).algorithm

    // Recommend based on overall efficiency
    const recommended = routes.reduce((best, current) => 
      (current.fuelEfficiency + current.timeEfficiency + current.costEfficiency) / 3 >
      (best.fuelEfficiency + best.timeEfficiency + best.costEfficiency) / 3 ? current : best
    ).algorithm

    return { bestTime, bestFuel, bestCost, recommended }
  }

  private calculateTotalDistance(waypoints: Waypoint[]): number {
    let total = 0
    for (let i = 1; i < waypoints.length; i++) {
      total += this.calculateGreatCircleDistance(
        { latitude: waypoints[i-1].latitude, longitude: waypoints[i-1].longitude },
        { latitude: waypoints[i].latitude, longitude: waypoints[i].longitude }
      )
    }
    return total
  }

  private generateRouteId(): string {
    return `route_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  // Database methods
  private async getAirportByCode(code: string) {
    return await prisma.airport.findUnique({
      where: { code: code.toUpperCase() }
    })
  }

  private async getAircraftById(id: string) {
    return await prisma.aircraft.findUnique({
      where: { id }
    })
  }

  private async getDefaultAircraft() {
    return await prisma.aircraft.findFirst({
      where: { manufacturer: 'Boeing' }
    }) || {
      id: 'default',
      cruiseSpeed: this.DEFAULT_CRUISE_SPEED,
      fuelConsumption: this.DEFAULT_FUEL_CONSUMPTION
    }
  }

  private async getWeatherDataAlongRoute(origin: any, destination: any): Promise<WeatherCondition[]> {
    // In a real implementation, this would fetch weather data from an API
    // For now, return mock weather data
    const numPoints = 5
    const weatherData: WeatherCondition[] = []
    
    for (let i = 0; i < numPoints; i++) {
      const t = i / (numPoints - 1)
      const lat = origin.latitude + (destination.latitude - origin.latitude) * t
      const lon = origin.longitude + (destination.longitude - origin.longitude) * t
      
      weatherData.push({
        latitude: lat,
        longitude: lon,
        temperature: 15 + Math.random() * 20,
        windSpeed: 10 + Math.random() * 40,
        windDirection: Math.random() * 360,
        visibility: 5000 + Math.random() * 10000,
        conditions: ['clear', 'cloudy', 'rainy'][Math.floor(Math.random() * 3)],
        severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any
      })
    }
    
    return weatherData
  }
} 