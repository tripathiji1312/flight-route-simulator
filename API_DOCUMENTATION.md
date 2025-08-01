# Flight Route Optimizer API Documentation

## Overview

The Flight Route Optimizer API provides comprehensive endpoints for optimizing flight routes, managing airports, aircraft, weather data, and flight plans. The API uses JWT authentication and includes proper validation with Zod.

## Base URL

```
http://localhost:3001/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### 1. Route Optimization

#### POST /routes/optimize

Optimize flight routes using multiple algorithms (great-circle, fuel-efficient, time-efficient, cost-efficient).

**Request Body:**
```json
{
  "origin": "JFK",
  "destination": "LHR",
  "aircraftId": "optional-aircraft-id",
  "preferences": {
    "prioritizeTime": false,
    "prioritizeFuel": true,
    "prioritizeCost": false,
    "avoidWeather": true,
    "preferDirect": false,
    "maxDistance": 6000,
    "maxDuration": 8,
    "maxCost": 50000,
    "requiredWaypoints": ["CDG"],
    "avoidRegions": [
      {
        "latitude": 45.0,
        "longitude": -75.0,
        "radius": 500
      }
    ]
  },
  "date": "2024-01-15T10:00:00Z",
  "passengers": 150,
  "cargo": 2000
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "routes": [
      {
        "id": "route_1234567890_abc123",
        "algorithm": "great-circle",
        "origin": {
          "id": "airport_1",
          "code": "JFK",
          "name": "John F. Kennedy International Airport",
          "city": "New York",
          "country": "United States",
          "latitude": 40.6413,
          "longitude": -73.7781,
          "altitude": 13
        },
        "destination": {
          "id": "airport_2",
          "code": "LHR",
          "name": "London Heathrow Airport",
          "city": "London",
          "country": "United Kingdom",
          "latitude": 51.4700,
          "longitude": -0.4543,
          "altitude": 25
        },
        "waypoints": [
          {
            "latitude": 40.6413,
            "longitude": -73.7781,
            "altitude": 11000,
            "timestamp": "2024-01-15T10:00:00Z",
            "distance": 0,
            "fuelRemaining": 100
          }
        ],
        "totalDistance": 5570.5,
        "totalDuration": 6.55,
        "totalFuelConsumption": 13926.25,
        "totalCost": 41878.75,
        "fuelEfficiency": 40.0,
        "timeEfficiency": 850.0,
        "costEfficiency": 0.13,
        "weatherConditions": [
          {
            "latitude": 40.6413,
            "longitude": -73.7781,
            "temperature": 15,
            "windSpeed": 20,
            "windDirection": 0,
            "visibility": 10000,
            "conditions": "clear",
            "severity": "low"
          }
        ],
        "restrictions": ["Weather avoidance enabled"],
        "confidence": 0.95,
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "comparison": {
      "bestTime": "time-efficient",
      "bestFuel": "fuel-efficient",
      "bestCost": "cost-efficient",
      "recommended": "great-circle"
    },
    "metadata": {
      "algorithmsUsed": ["great-circle", "fuel-efficient", "time-efficient", "cost-efficient"],
      "processingTime": 1250,
      "weatherDataPoints": 5,
      "restrictionsApplied": ["prioritizeFuel: true", "avoidWeather: true"]
    }
  },
  "message": "Route optimization completed successfully"
}
```

### 2. Airport Search

#### GET /airports/search

Search airports by code, name, city, or country.

**Query Parameters:**
- `query` (required): Search term
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 10, max: 100)
- `country` (optional): Filter by country

**Example Request:**
```
GET /airports/search?query=JFK&page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "airports": [
      {
        "id": "airport_1",
        "code": "JFK",
        "name": "John F. Kennedy International Airport",
        "city": "New York",
        "country": "United States",
        "latitude": 40.6413,
        "longitude": -73.7781,
        "altitude": 13
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10,
    "hasMore": false
  },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

### 3. Weather Data

#### GET /weather/{lat}/{lon}

Get weather data for specific coordinates.

**Path Parameters:**
- `lat`: Latitude (-90 to 90)
- `lon`: Longitude (-180 to 180)

**Example Request:**
```
GET /weather/40.7128/-74.0060
```

**Response:**
```json
{
  "success": true,
  "data": {
    "latitude": 40.7128,
    "longitude": -74.0060,
    "temperature": 22.5,
    "windSpeed": 15.3,
    "windDirection": 180.0,
    "visibility": 12000,
    "conditions": "clear",
    "severity": "low",
    "humidity": 65.2,
    "pressure": 1013.2,
    "timestamp": "2024-01-15T10:00:00Z"
  },
  "message": "Weather data retrieved successfully"
}
```

### 4. Flight Plans

#### POST /flights/plan

Create a new flight plan.

**Request Body:**
```json
{
  "name": "JFK to LHR Flight Plan",
  "description": "Commercial flight from New York to London",
  "routeId": "route_1234567890_abc123",
  "aircraftId": "aircraft_1",
  "passengers": 150,
  "cargo": 2000,
  "departureTime": "2024-01-15T10:00:00Z",
  "arrivalTime": "2024-01-15T16:30:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "flight_plan_1",
    "name": "JFK to LHR Flight Plan",
    "description": "Commercial flight from New York to London",
    "routeId": "route_1234567890_abc123",
    "aircraftId": "aircraft_1",
    "pilotId": "user_1",
    "passengers": 150,
    "cargo": 2000,
    "departureTime": "2024-01-15T10:00:00Z",
    "arrivalTime": "2024-01-15T16:30:00Z",
    "status": "draft",
    "createdAt": "2024-01-15T09:00:00Z",
    "updatedAt": "2024-01-15T09:00:00Z",
    "route": {
      "id": "route_1234567890_abc123",
      "origin": {
        "code": "JFK",
        "name": "John F. Kennedy International Airport"
      },
      "destination": {
        "code": "LHR",
        "name": "London Heathrow Airport"
      }
    },
    "aircraft": {
      "id": "aircraft_1",
      "type": "Commercial",
      "manufacturer": "Boeing",
      "model": "777-300ER"
    }
  },
  "message": "Flight plan created successfully"
}
```

### 5. Route Analysis

#### GET /flights/{id}/analysis

Get detailed analysis for a specific route.

**Path Parameters:**
- `id`: Route ID

**Example Request:**
```
GET /flights/route_1234567890_abc123/analysis
```

**Response:**
```json
{
  "success": true,
  "data": {
    "routeId": "route_1234567890_abc123",
    "fuelAnalysis": {
      "totalConsumption": 13926.25,
      "efficiency": 40.0,
      "cost": 11141.0,
      "savings": 1392.625
    },
    "timeAnalysis": {
      "totalDuration": 6.55,
      "efficiency": 850.0,
      "delays": 0,
      "savings": 0.3275
    },
    "costAnalysis": {
      "totalCost": 41878.75,
      "breakdown": {
        "fuel": 11141.0,
        "time": 3275.0,
        "maintenance": 278.5,
        "crew": 1310.0,
        "other": 4187.875
      },
      "savings": 3350.3
    },
    "weatherAnalysis": {
      "conditions": [
        {
          "latitude": 40.6413,
          "longitude": -73.7781,
          "temperature": 15,
          "windSpeed": 20,
          "windDirection": 0,
          "visibility": 10000,
          "conditions": "clear",
          "severity": "low"
        }
      ],
      "impact": "low",
      "recommendations": [
        "Monitor weather conditions",
        "Consider alternative routes if needed"
      ]
    },
    "safetyAnalysis": {
      "riskLevel": "low",
      "factors": [
        "Standard flight path",
        "Good weather conditions"
      ],
      "recommendations": [
        "Follow standard procedures",
        "Monitor weather updates"
      ]
    }
  },
  "message": "Route analysis completed successfully"
}
```

### 6. Aircraft

#### GET /aircraft

List available aircraft with filtering.

**Query Parameters:**
- `type` (optional): Filter by aircraft type
- `manufacturer` (optional): Filter by manufacturer
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 10, max: 100)

**Example Request:**
```
GET /aircraft?manufacturer=Boeing&page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "aircraft_1",
      "type": "Commercial",
      "manufacturer": "Boeing",
      "model": "777-300ER",
      "maxRange": 14680,
      "maxAltitude": 13100,
      "fuelCapacity": 181280,
      "cruiseSpeed": 892,
      "fuelConsumption": 2.5,
      "createdAt": "2024-01-15T00:00:00Z",
      "updatedAt": "2024-01-15T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

## Error Responses

All endpoints return consistent error responses:

### Validation Error (400)
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "origin",
      "message": "Airport code must be 3 characters"
    }
  ]
}
```

### Authentication Error (401)
```json
{
  "success": false,
  "error": "User authentication required"
}
```

### Not Found Error (404)
```json
{
  "success": false,
  "error": "Route not found"
}
```

### Server Error (500)
```json
{
  "success": false,
  "error": "Failed to optimize route",
  "message": "An error occurred during route optimization"
}
```

## Rate Limiting

The API implements rate limiting:
- **Window**: 15 minutes
- **Limit**: 100 requests per IP address
- **Response**: 429 Too Many Requests with appropriate message

## Data Types

### Optimization Preferences
```typescript
interface OptimizationPreferences {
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
```

### Weather Condition
```typescript
interface WeatherCondition {
  latitude: number
  longitude: number
  temperature: number
  windSpeed: number
  windDirection: number
  visibility: number
  conditions: string
  severity: 'low' | 'medium' | 'high'
}
```

### Waypoint
```typescript
interface Waypoint {
  latitude: number
  longitude: number
  altitude: number
  timestamp: string
  distance: number
  fuelRemaining: number
}
```

## Testing

### Using cURL

**Route Optimization:**
```bash
curl -X POST http://localhost:3001/api/routes/optimize \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "origin": "JFK",
    "destination": "LHR",
    "preferences": {
      "prioritizeFuel": true,
      "avoidWeather": true
    }
  }'
```

**Airport Search:**
```bash
curl "http://localhost:3001/api/airports/search?query=JFK&page=1&limit=10"
```

**Weather Data:**
```bash
curl "http://localhost:3001/api/weather/40.7128/-74.0060"
```

### Using Postman

1. Import the collection
2. Set the base URL to `http://localhost:3001/api`
3. Add your JWT token to the Authorization header
4. Test each endpoint with appropriate request bodies

## Development

### Running the Server

```bash
cd server
npm run dev
```

### Database Setup

```bash
cd server
npm run db:generate
npm run db:push
npm run db:seed
```

### API Documentation

Access the interactive Swagger documentation at:
```
http://localhost:3001/api/docs
```

## Notes

- All timestamps are in ISO 8601 format
- Distances are in kilometers
- Durations are in hours
- Fuel consumption is in kg
- Costs are in USD
- Coordinates use decimal degrees
- Altitudes are in meters 