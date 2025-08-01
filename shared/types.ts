// Shared types between frontend and backend

export interface Airport {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  altitude: number;
}

export interface FlightRoute {
  id: string;
  origin: Airport;
  destination: Airport;
  distance: number;
  duration: number;
  fuelConsumption: number;
  cost: number;
  waypoints: Waypoint[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Waypoint {
  latitude: number;
  longitude: number;
  altitude: number;
  timestamp: Date;
}

export interface OptimizationRequest {
  origin: string; // Airport code
  destination: string; // Airport code
  constraints: OptimizationConstraints;
  preferences: OptimizationPreferences;
}

export interface OptimizationConstraints {
  maxDistance?: number;
  maxDuration?: number;
  maxCost?: number;
  avoidRegions?: GeoRegion[];
  requiredWaypoints?: string[]; // Airport codes
}

export interface OptimizationPreferences {
  prioritizeCost?: boolean;
  prioritizeTime?: boolean;
  prioritizeFuel?: boolean;
  preferDirectRoutes?: boolean;
  avoidWeather?: boolean;
}

export interface GeoRegion {
  name: string;
  coordinates: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Weather data types
export interface WeatherData {
  location: {
    latitude: number;
    longitude: number;
  };
  temperature: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  conditions: string;
  timestamp: Date;
}

// Aircraft types
export interface Aircraft {
  id: string;
  type: string;
  manufacturer: string;
  model: string;
  maxRange: number;
  maxAltitude: number;
  fuelCapacity: number;
  cruiseSpeed: number;
  fuelConsumption: number; // per hour
} 