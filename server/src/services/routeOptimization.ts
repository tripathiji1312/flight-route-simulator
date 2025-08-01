interface Airport {
  id: string
  code: string
  name: string
  city: string
  country: string
  latitude: number
  longitude: number
  altitude: number
}

interface OptimizationConstraints {
  maxDistance?: number
  maxDuration?: number
  maxCost?: number
  avoidRegions?: any[]
  requiredWaypoints?: string[]
}

interface OptimizationPreferences {
  prioritizeCost?: boolean
  prioritizeTime?: boolean
  prioritizeFuel?: boolean
  preferDirectRoutes?: boolean
  avoidWeather?: boolean
}

interface OptimizedRoute {
  distance: number
  duration: number
  fuelConsumption: number
  cost: number
  waypoints: any[]
}

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Calculate great circle waypoints
function calculateGreatCircleWaypoints(
  origin: Airport,
  destination: Airport,
  numPoints: number = 50
): any[] {
  const waypoints = []
  
  for (let i = 0; i <= numPoints; i++) {
    const fraction = i / numPoints
    
    // Convert to radians
    const lat1 = origin.latitude * Math.PI / 180
    const lon1 = origin.longitude * Math.PI / 180
    const lat2 = destination.latitude * Math.PI / 180
    const lon2 = destination.longitude * Math.PI / 180
    
    // Calculate intermediate point
    const A = Math.sin((1 - fraction) * Math.acos(Math.cos(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1) + Math.sin(lat1) * Math.sin(lat2))) / Math.sin(Math.acos(Math.cos(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1) + Math.sin(lat1) * Math.sin(lat2)))
    const B = Math.sin(fraction * Math.acos(Math.cos(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1) + Math.sin(lat1) * Math.sin(lat2))) / Math.sin(Math.acos(Math.cos(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1) + Math.sin(lat1) * Math.sin(lat2)))
    
    const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2)
    const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2)
    const z = A * Math.sin(lat1) + B * Math.sin(lat2)
    
    const lat = Math.atan2(z, Math.sqrt(x * x + y * y))
    const lon = Math.atan2(y, x)
    
    waypoints.push({
      latitude: lat * 180 / Math.PI,
      longitude: lon * 180 / Math.PI,
      altitude: 10000 + Math.random() * 5000, // Random altitude between 10-15km
      timestamp: new Date(Date.now() + i * 60000), // 1 minute intervals
    })
  }
  
  return waypoints
}

// Calculate flight metrics
function calculateFlightMetrics(
  origin: Airport,
  destination: Airport,
  waypoints: any[]
): { distance: number; duration: number; fuelConsumption: number; cost: number } {
  const distance = calculateDistance(
    origin.latitude,
    origin.longitude,
    destination.latitude,
    destination.longitude
  )
  
  // Average commercial aircraft speed: 800-900 km/h
  const averageSpeed = 850 // km/h
  const duration = distance / averageSpeed // hours
  
  // Fuel consumption: ~2.5-3.5 kg/km for commercial aircraft
  const fuelPerKm = 3.0 // kg/km
  const fuelConsumption = distance * fuelPerKm
  
  // Cost calculation: fuel + operational costs
  const fuelPrice = 2.5 // USD per kg
  const operationalCostPerHour = 5000 // USD per hour
  const cost = (fuelConsumption * fuelPrice) + (duration * operationalCostPerHour)
  
  return {
    distance: Math.round(distance * 100) / 100,
    duration: Math.round(duration * 100) / 100,
    fuelConsumption: Math.round(fuelConsumption * 100) / 100,
    cost: Math.round(cost * 100) / 100,
  }
}

export async function optimizeFlightRoute(
  origin: Airport,
  destination: Airport,
  constraints?: OptimizationConstraints,
  preferences?: OptimizationPreferences
): Promise<OptimizedRoute> {
  try {
    // For now, implement a simple great circle route
    // In a real implementation, this would include:
    // - Weather avoidance
    // - Airspace restrictions
    // - Fuel optimization
    // - Multiple algorithm options (A*, Dijkstra, etc.)
    
    const waypoints = calculateGreatCircleWaypoints(origin, destination)
    const metrics = calculateFlightMetrics(origin, destination, waypoints)
    
    // Apply constraints if provided
    if (constraints?.maxDistance && metrics.distance > constraints.maxDistance) {
      throw new Error('Route exceeds maximum distance constraint')
    }
    
    if (constraints?.maxDuration && metrics.duration > constraints.maxDuration) {
      throw new Error('Route exceeds maximum duration constraint')
    }
    
    if (constraints?.maxCost && metrics.cost > constraints.maxCost) {
      throw new Error('Route exceeds maximum cost constraint')
    }
    
    // Apply preferences (simplified implementation)
    if (preferences?.prioritizeTime) {
      // Could implement faster route with more fuel consumption
      metrics.fuelConsumption *= 1.2
      metrics.cost *= 1.1
    }
    
    if (preferences?.prioritizeFuel) {
      // Could implement more fuel-efficient route
      metrics.duration *= 1.1
      metrics.cost *= 0.9
    }
    
    return {
      ...metrics,
      waypoints,
    }
  } catch (error) {
    console.error('Route optimization error:', error)
    throw new Error('Failed to optimize route')
  }
} 