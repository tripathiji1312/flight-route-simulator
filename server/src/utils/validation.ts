import { z } from 'zod'

// Base schemas
export const airportCodeSchema = z.string().length(3, 'Airport code must be 3 characters')

export const coordinateSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  radius: z.number().min(0)
})

// Optimization preferences schema
export const optimizationPreferencesSchema = z.object({
  prioritizeTime: z.boolean().optional(),
  prioritizeFuel: z.boolean().optional(),
  prioritizeCost: z.boolean().optional(),
  avoidWeather: z.boolean().optional(),
  preferDirect: z.boolean().optional(),
  maxDistance: z.number().min(0).optional(),
  maxDuration: z.number().min(0).optional(),
  maxCost: z.number().min(0).optional(),
  requiredWaypoints: z.array(z.string()).optional(),
  avoidRegions: z.array(coordinateSchema).optional()
})

// Route optimization request schema
export const routeOptimizationRequestSchema = z.object({
  origin: airportCodeSchema,
  destination: airportCodeSchema,
  aircraftId: z.string().cuid().optional(),
  preferences: optimizationPreferencesSchema,
  date: z.string().datetime().optional(),
  passengers: z.number().min(0).max(1000).optional(),
  cargo: z.number().min(0).optional()
})

// Airport search schema
export const airportSearchSchema = z.object({
  query: z.string().min(1, 'Search query is required'),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  country: z.string().optional()
})

// Weather data schema
export const weatherDataSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180)
})

// Flight plan creation schema
export const flightPlanSchema = z.object({
  name: z.string().min(1, 'Flight plan name is required').max(100),
  description: z.string().max(500).optional(),
  routeId: z.string().cuid(),
  aircraftId: z.string().cuid(),
  passengers: z.number().min(0).max(1000).default(0),
  cargo: z.number().min(0).default(0),
  departureTime: z.string().datetime(),
  arrivalTime: z.string().datetime()
})

// Route analysis schema
export const routeAnalysisSchema = z.object({
  id: z.string().cuid()
})

// Aircraft list schema
export const aircraftListSchema = z.object({
  type: z.string().optional(),
  manufacturer: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10)
})

// Validation middleware
export const validateRequest = (schema: z.ZodSchema) => {
  return async (req: any, res: any, next: any) => {
    try {
      const validatedData = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params
      })
      
      // Merge validated data back into request
      if (validatedData.body) req.body = validatedData.body
      if (validatedData.query) req.query = validatedData.query
      if (validatedData.params) req.params = validatedData.params
      
      next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        })
      }
      next(error)
    }
  }
}

// Specific validation middlewares
export const validateRouteOptimization = validateRequest(
  z.object({
    body: routeOptimizationRequestSchema
  })
)

export const validateAirportSearch = validateRequest(
  z.object({
    query: airportSearchSchema
  })
)

export const validateWeatherData = validateRequest(
  z.object({
    params: weatherDataSchema
  })
)

export const validateFlightPlan = validateRequest(
  z.object({
    body: flightPlanSchema
  })
)

export const validateRouteAnalysis = validateRequest(
  z.object({
    params: routeAnalysisSchema
  })
)

export const validateAircraftList = validateRequest(
  z.object({
    query: aircraftListSchema
  })
) 