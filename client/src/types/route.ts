export interface Airport {
  id: string
  code: string
  name: string
  city: string
  country: string
  latitude: number
  longitude: number
  altitude: number
}

export interface FlightRoute {
  id: string
  origin: Airport
  destination: Airport
  distance: number
  duration: number
  fuelConsumption: number
  cost: number
  waypoints: Waypoint[]
  createdAt: Date
  updatedAt: Date
}

export interface Waypoint {
  latitude: number
  longitude: number
  altitude: number
  timestamp: Date
}

export interface OptimizationRequest {
  origin: string
  destination: string
  constraints: OptimizationConstraints
  preferences: OptimizationPreferences
}

export interface OptimizationConstraints {
  maxDistance?: number
  maxDuration?: number
  maxCost?: number
  avoidRegions?: GeoRegion[]
  requiredWaypoints?: string[]
}

export interface OptimizationPreferences {
  prioritizeCost?: boolean
  prioritizeTime?: boolean
  prioritizeFuel?: boolean
  preferDirectRoutes?: boolean
  avoidWeather?: boolean
}

export interface GeoRegion {
  name: string
  coordinates: {
    north: number
    south: number
    east: number
    west: number
  }
} 