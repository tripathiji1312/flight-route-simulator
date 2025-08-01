// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

// Application Constants
export const APP_NAME = 'Flight Route Optimizer'
export const APP_VERSION = '1.0.0'

// Route Optimization Constants
export const DEFAULT_CRUISE_SPEED = 850 // km/h
export const DEFAULT_FUEL_CONSUMPTION = 2.5 // kg/km
export const DEFAULT_COST_PER_KM = 0.15 // USD/km

// Distance Constants
export const EARTH_RADIUS = 6371 // km

// UI Constants
export const ANIMATION_DURATION = 300 // ms
export const TOAST_DURATION = 4000 // ms

// Pagination
export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 100

// File Upload
export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif']

// Validation
export const PASSWORD_MIN_LENGTH = 6
export const NAME_MIN_LENGTH = 2
export const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i

// Map/Globe Constants
export const DEFAULT_ZOOM = 2
export const MIN_ZOOM = 1
export const MAX_ZOOM = 18
export const DEFAULT_CENTER = { lat: 0, lng: 0 }

// Weather Constants
export const WEATHER_UPDATE_INTERVAL = 300000 // 5 minutes
export const WEATHER_CACHE_DURATION = 600000 // 10 minutes

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
  TIMEOUT: 'Request timed out. Please try again.',
} as const

// Success Messages
export const SUCCESS_MESSAGES = {
  ROUTE_CREATED: 'Route created successfully!',
  ROUTE_UPDATED: 'Route updated successfully!',
  ROUTE_DELETED: 'Route deleted successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PASSWORD_CHANGED: 'Password changed successfully!',
  LOGIN_SUCCESS: 'Login successful!',
  REGISTER_SUCCESS: 'Registration successful!',
  LOGOUT_SUCCESS: 'Logged out successfully!',
} as const 