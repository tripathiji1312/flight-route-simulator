// Route optimization types and interfaces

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

export interface Aircraft {
  id: string
  type: string
  manufacturer: string
  model: string
  maxRange: number
  maxAltitude: number
  fuelCapacity: number
  cruiseSpeed: number
  fuelConsumption: number
}

export interface Waypoint {
  latitude: number
  longitude: number
  altitude: number
  timestamp: string
  distance: number
  fuelRemaining: number
}

export interface OptimizationPreferences {
  prioritizeTime?: boolean
  prioritizeFuel?: boolean
  prioritizeCost?: boolean
  avoidWeather?: boolean
  preferDirect?: boolean
  maxDistance?: number
  maxDuration?: number
  maxCost?: number
  requiredWaypoints?: string[]
  avoidRegions?: Array<{
    latitude: number
    longitude: number
    radius: number
  }>
}

export interface RouteOptimizationRequest {
  origin: string // Airport code
  destination: string // Airport code
  aircraftId?: string
  preferences: OptimizationPreferences
  date?: string // ISO date string
  passengers?: number
  cargo?: number
}

export interface OptimizedRoute {
  id: string
  algorithm: string
  origin: Airport
  destination: Airport
  waypoints: Waypoint[]
  totalDistance: number
  totalDuration: number
  totalFuelConsumption: number
  totalCost: number
  fuelEfficiency: number
  timeEfficiency: number
  costEfficiency: number
  weatherConditions: WeatherCondition[]
  restrictions: string[]
  confidence: number
  createdAt: string
}

export interface WeatherCondition {
  latitude: number
  longitude: number
  temperature: number
  windSpeed: number
  windDirection: number
  visibility: number
  conditions: string
  severity: 'low' | 'medium' | 'high'
}

export interface RouteAnalysis {
  routeId: string
  fuelAnalysis: {
    totalConsumption: number
    efficiency: number
    cost: number
    savings: number
  }
  timeAnalysis: {
    totalDuration: number
    efficiency: number
    delays: number
    savings: number
  }
  costAnalysis: {
    totalCost: number
    breakdown: {
      fuel: number
      time: number
      maintenance: number
      crew: number
      other: number
    }
    savings: number
  }
  weatherAnalysis: {
    conditions: WeatherCondition[]
    impact: 'low' | 'medium' | 'high'
    recommendations: string[]
  }
  safetyAnalysis: {
    riskLevel: 'low' | 'medium' | 'high'
    factors: string[]
    recommendations: string[]
  }
}

export interface FlightPlan {
  id: string
  name: string
  description?: string
  routeId: string
  aircraftId: string
  pilotId: string
  passengers: number
  cargo: number
  departureTime: string
  arrivalTime: string
  status: 'draft' | 'approved' | 'active' | 'completed' | 'cancelled'
  createdAt: string
  updatedAt: string
}

export interface AirportSearchResponse {
  airports: Airport[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

export interface RouteOptimizationResponse {
  routes: OptimizedRoute[]
  comparison: {
    bestTime: string
    bestFuel: string
    bestCost: string
    recommended: string
  }
  metadata: {
    algorithmsUsed: string[]
    processingTime: number
    weatherDataPoints: number
    restrictionsApplied: string[]
  }
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Error types
export interface ApiError {
  code: string
  message: string
  details?: any
  timestamp: string
}

// Validation schemas (for Zod)
export const optimizationPreferencesSchema = {
  prioritizeTime: { type: 'boolean', optional: true },
  prioritizeFuel: { type: 'boolean', optional: true },
  prioritizeCost: { type: 'boolean', optional: true },
  avoidWeather: { type: 'boolean', optional: true },
  preferDirect: { type: 'boolean', optional: true },
  maxDistance: { type: 'number', min: 0, optional: true },
  maxDuration: { type: 'number', min: 0, optional: true },
  maxCost: { type: 'number', min: 0, optional: true },
  requiredWaypoints: { type: 'array', items: { type: 'string' }, optional: true },
  avoidRegions: {
    type: 'array',
    items: {
      type: 'object',
      properties: {
        latitude: { type: 'number', min: -90, max: 90 },
        longitude: { type: 'number', min: -180, max: 180 },
        radius: { type: 'number', min: 0 }
      }
    },
    optional: true
  }
}

export const routeOptimizationRequestSchema = {
  origin: { type: 'string', minLength: 3, maxLength: 4 },
  destination: { type: 'string', minLength: 3, maxLength: 4 },
  aircraftId: { type: 'string', optional: true },
  preferences: { type: 'object', properties: optimizationPreferencesSchema },
  date: { type: 'string', format: 'date', optional: true },
  passengers: { type: 'number', min: 0, max: 1000, optional: true },
  cargo: { type: 'number', min: 0, optional: true }
} 