// Advanced route optimization types and interfaces

export interface Coordinate {
  latitude: number
  longitude: number
  altitude?: number
}

export interface Waypoint extends Coordinate {
  id: string
  timestamp: string
  distance: number
  fuelRemaining: number
  weatherConditions?: WeatherCondition
  airTrafficDensity?: number
  restricted?: boolean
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
  turbulence?: number
  icing?: boolean
}

export interface AircraftSpecs {
  id: string
  type: string
  manufacturer: string
  model: string
  maxRange: number
  maxAltitude: number
  fuelCapacity: number
  cruiseSpeed: number
  fuelConsumption: number
  maxPayload: number
  operatingCost: number
  maintenanceCost: number
}

export interface OptimizationConstraints {
  maxDistance?: number
  maxDuration?: number
  maxCost?: number
  maxFuelConsumption?: number
  avoidWeather?: boolean
  avoidRestrictedAreas?: boolean
  preferDirect?: boolean
  requiredWaypoints?: string[]
  avoidRegions?: Array<{
    latitude: number
    longitude: number
    radius: number
  }>
  airTrafficRestrictions?: string[]
  timeWindows?: Array<{
    start: string
    end: string
    allowed: boolean
  }>
}

export interface OptimizationPreferences {
  prioritizeTime?: boolean
  prioritizeFuel?: boolean
  prioritizeCost?: boolean
  prioritizeSafety?: boolean
  balanceAll?: boolean
  algorithmWeights?: {
    time: number
    fuel: number
    cost: number
    safety: number
  }
}

export interface RouteNode {
  id: string
  coordinate: Coordinate
  connections: RouteConnection[]
  weather?: WeatherCondition
  airTrafficDensity?: number
  restricted?: boolean
  cost?: number
}

export interface RouteConnection {
  from: string
  to: string
  distance: number
  time: number
  fuelConsumption: number
  cost: number
  weatherImpact: number
  airTrafficImpact: number
  safetyScore: number
}

export interface OptimizationResult {
  algorithm: string
  route: OptimizedRoute
  scores: {
    time: number
    fuel: number
    cost: number
    safety: number
    overall: number
  }
  metadata: {
    processingTime: number
    iterations: number
    convergence: boolean
    confidence: number
  }
}

export interface OptimizedRoute {
  id: string
  waypoints: Waypoint[]
  totalDistance: number
  totalDuration: number
  totalFuelConsumption: number
  totalCost: number
  fuelEfficiency: number
  timeEfficiency: number
  costEfficiency: number
  safetyScore: number
  weatherConditions: WeatherCondition[]
  restrictions: string[]
  airTrafficImpact: number
  confidence: number
  createdAt: string
}

export interface DijkstraNode {
  id: string
  distance: number
  previous?: string
  visited: boolean
  weight: number
}

export interface AStarNode {
  id: string
  g: number // Cost from start to current node
  h: number // Heuristic (estimated cost from current to goal)
  f: number // Total cost (g + h)
  previous?: string
  visited: boolean
}

export interface GeneticIndividual {
  route: string[]
  fitness: number
  scores: {
    time: number
    fuel: number
    cost: number
    safety: number
  }
}

export interface AntColonyNode {
  id: string
  pheromone: number
  distance: number
  connections: Map<string, number>
}

export interface OptimizationContext {
  origin: Coordinate
  destination: Coordinate
  aircraft: AircraftSpecs
  weatherData: WeatherCondition[]
  constraints: OptimizationConstraints
  preferences: OptimizationPreferences
  waypoints: RouteNode[]
  airTrafficData?: Map<string, number>
  restrictedAreas?: Array<{
    center: Coordinate
    radius: number
    type: string
  }>
}

export interface AlgorithmConfig {
  dijkstra: {
    maxIterations: number
    weightFunction: 'distance' | 'time' | 'cost' | 'fuel' | 'custom'
  }
  aStar: {
    heuristicFunction: 'euclidean' | 'manhattan' | 'greatCircle' | 'custom'
    maxIterations: number
  }
  genetic: {
    populationSize: number
    generations: number
    mutationRate: number
    crossoverRate: number
    eliteSize: number
  }
  antColony: {
    antCount: number
    iterations: number
    evaporationRate: number
    alpha: number // Pheromone importance
    beta: number // Distance importance
  }
}

export interface OptimizationError extends Error {
  code: string
  algorithm?: string
  context?: any
}

// Algorithm-specific result types
export interface DijkstraResult extends OptimizationResult {
  algorithm: 'dijkstra'
  shortestPath: string[]
  distances: Map<string, number>
}

export interface AStarResult extends OptimizationResult {
  algorithm: 'aStar'
  path: string[]
  exploredNodes: number
}

export interface GeneticResult extends OptimizationResult {
  algorithm: 'genetic'
  population: GeneticIndividual[]
  generationHistory: Array<{
    generation: number
    bestFitness: number
    averageFitness: number
  }>
}

export interface AntColonyResult extends OptimizationResult {
  algorithm: 'antColony'
  pheromoneMatrix: Map<string, Map<string, number>>
  antPaths: string[][]
}

// Utility types
export type AlgorithmType = 'dijkstra' | 'aStar' | 'genetic' | 'antColony' | 'hybrid'

export type WeightFunction = (connection: RouteConnection, context: OptimizationContext) => number

export type HeuristicFunction = (current: Coordinate, goal: Coordinate) => number

export type FitnessFunction = (individual: GeneticIndividual, context: OptimizationContext) => number

export interface OptimizationMetrics {
  time: number
  fuel: number
  cost: number
  safety: number
  distance: number
  waypoints: number
  complexity: number
}

export interface RouteComparison {
  algorithm: string
  metrics: OptimizationMetrics
  ranking: number
  recommendation: boolean
  tradeoffs: string[]
} 