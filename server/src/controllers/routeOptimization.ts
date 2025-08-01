import { Request, Response } from 'express'
import { RouteOptimizationService } from '../services/routeOptimizationService'
import { PrismaClient } from '@prisma/client'
import { RouteOptimizationRequest, RouteAnalysis, FlightPlan, ApiResponse } from '../types/route'

const prisma = new PrismaClient()
const optimizationService = new RouteOptimizationService()

/**
 * POST /api/routes/optimize
 * Main route optimization endpoint
 */
export const optimizeRoute = async (req: Request, res: Response) => {
  try {
    const request: RouteOptimizationRequest = req.body

    // Validate that origin and destination are different
    if (request.origin === request.destination) {
      return res.status(400).json({
        success: false,
        error: 'Origin and destination airports cannot be the same'
      })
    }

    const result = await optimizationService.optimizeRoute(request)

    const response: ApiResponse<typeof result> = {
      success: true,
      data: result,
      message: 'Route optimization completed successfully'
    }

    res.status(200).json(response)
  } catch (error: any) {
    console.error('Route optimization error:', error)
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to optimize route',
      message: 'An error occurred during route optimization'
    })
  }
}

/**
 * GET /api/airports/search?query={term}
 * Airport search endpoint
 */
export const searchAirports = async (req: Request, res: Response) => {
  try {
    const { query, page = 1, limit = 10, country } = req.query

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      })
    }

    const skip = (Number(page) - 1) * Number(limit)
    const searchTerm = query.toLowerCase()

    // Build search conditions
    const where: any = {
      OR: [
        { code: { contains: searchTerm, mode: 'insensitive' } },
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { city: { contains: searchTerm, mode: 'insensitive' } },
        { country: { contains: searchTerm, mode: 'insensitive' } }
      ]
    }

    if (country && typeof country === 'string') {
      where.country = { contains: country, mode: 'insensitive' }
    }

    const [airports, total] = await Promise.all([
      prisma.airport.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { name: 'asc' }
      }),
      prisma.airport.count({ where })
    ])

    const totalPages = Math.ceil(total / Number(limit))

    const response: ApiResponse<{
      airports: typeof airports
      total: number
      page: number
      limit: number
      hasMore: boolean
    }> = {
      success: true,
      data: {
        airports,
        total,
        page: Number(page),
        limit: Number(limit),
        hasMore: Number(page) < totalPages
      },
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      }
    }

    res.status(200).json(response)
  } catch (error: any) {
    console.error('Airport search error:', error)
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to search airports',
      message: 'An error occurred during airport search'
    })
  }
}

/**
 * GET /api/weather/:lat/:lon
 * Weather data for coordinates
 */
export const getWeatherData = async (req: Request, res: Response) => {
  try {
    const { lat, lon } = req.params
    const latitude = parseFloat(lat)
    const longitude = parseFloat(lon)

    // Validate coordinates
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid coordinates provided'
      })
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        error: 'Coordinates out of valid range'
      })
    }

    // In a real implementation, this would fetch from a weather API
    // For now, return mock weather data
    const weatherData = {
      latitude,
      longitude,
      temperature: 15 + Math.random() * 20,
      windSpeed: 10 + Math.random() * 40,
      windDirection: Math.random() * 360,
      visibility: 5000 + Math.random() * 10000,
      conditions: ['clear', 'cloudy', 'rainy', 'stormy'][Math.floor(Math.random() * 4)],
      severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      humidity: 40 + Math.random() * 40,
      pressure: 1000 + Math.random() * 50,
      timestamp: new Date().toISOString()
    }

    const response: ApiResponse<typeof weatherData> = {
      success: true,
      data: weatherData,
      message: 'Weather data retrieved successfully'
    }

    res.status(200).json(response)
  } catch (error: any) {
    console.error('Weather data error:', error)
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get weather data',
      message: 'An error occurred while fetching weather data'
    })
  }
}

/**
 * POST /api/flights/plan
 * Create flight plan
 */
export const createFlightPlan = async (req: Request, res: Response) => {
  try {
    const { name, description, routeId, aircraftId, passengers, cargo, departureTime, arrivalTime } = req.body
    const userId = req.user?.id

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User authentication required'
      })
    }

    // Validate that route and aircraft exist
    const [route, aircraft] = await Promise.all([
      prisma.route.findUnique({ where: { id: routeId } }),
      prisma.aircraft.findUnique({ where: { id: aircraftId } })
    ])

    if (!route) {
      return res.status(404).json({
        success: false,
        error: 'Route not found'
      })
    }

    if (!aircraft) {
      return res.status(404).json({
        success: false,
        error: 'Aircraft not found'
      })
    }

    // Create flight plan
    const flightPlan = await prisma.flightPlan.create({
      data: {
        name,
        description,
        routeId,
        aircraftId,
        pilotId: userId,
        passengers: passengers || 0,
        cargo: cargo || 0,
        departureTime: new Date(departureTime),
        arrivalTime: new Date(arrivalTime),
        status: 'draft'
      },
      include: {
        route: {
          include: {
            origin: true,
            destination: true
          }
        },
        aircraft: true
      }
    })

    const response: ApiResponse<typeof flightPlan> = {
      success: true,
      data: flightPlan,
      message: 'Flight plan created successfully'
    }

    res.status(201).json(response)
  } catch (error: any) {
    console.error('Flight plan creation error:', error)
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create flight plan',
      message: 'An error occurred while creating flight plan'
    })
  }
}

/**
 * GET /api/flights/:id/analysis
 * Get route analysis
 */
export const getRouteAnalysis = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.user?.id

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User authentication required'
      })
    }

    // Get the route
    const route = await prisma.route.findFirst({
      where: { id, userId },
      include: {
        origin: true,
        destination: true
      }
    })

    if (!route) {
      return res.status(404).json({
        success: false,
        error: 'Route not found'
      })
    }

    // Generate analysis (in a real implementation, this would be more sophisticated)
    const analysis: RouteAnalysis = {
      routeId: id,
      fuelAnalysis: {
        totalConsumption: route.fuelConsumption,
        efficiency: (route.distance / route.fuelConsumption) * 100,
        cost: route.fuelConsumption * 0.8,
        savings: route.fuelConsumption * 0.1 // 10% potential savings
      },
      timeAnalysis: {
        totalDuration: route.duration,
        efficiency: (route.distance / route.duration) * 100,
        delays: 0,
        savings: route.duration * 0.05 // 5% potential time savings
      },
      costAnalysis: {
        totalCost: route.cost,
        breakdown: {
          fuel: route.fuelConsumption * 0.8,
          time: route.duration * 500,
          maintenance: route.distance * 0.05,
          crew: route.duration * 200,
          other: route.cost * 0.1
        },
        savings: route.cost * 0.08 // 8% potential cost savings
      },
      weatherAnalysis: {
        conditions: [
          {
            latitude: route.origin.latitude,
            longitude: route.origin.longitude,
            temperature: 15,
            windSpeed: 20,
            windDirection: 0,
            visibility: 10000,
            conditions: 'clear',
            severity: 'low'
          }
        ],
        impact: 'low',
        recommendations: ['Monitor weather conditions', 'Consider alternative routes if needed']
      },
      safetyAnalysis: {
        riskLevel: 'low',
        factors: ['Standard flight path', 'Good weather conditions'],
        recommendations: ['Follow standard procedures', 'Monitor weather updates']
      }
    }

    const response: ApiResponse<RouteAnalysis> = {
      success: true,
      data: analysis,
      message: 'Route analysis completed successfully'
    }

    res.status(200).json(response)
  } catch (error: any) {
    console.error('Route analysis error:', error)
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze route',
      message: 'An error occurred during route analysis'
    })
  }
}

/**
 * GET /api/aircraft
 * List available aircraft
 */
export const getAircraft = async (req: Request, res: Response) => {
  try {
    const { type, manufacturer, page = 1, limit = 10 } = req.query

    const skip = (Number(page) - 1) * Number(limit)

    // Build filter conditions
    const where: any = {}
    if (type && typeof type === 'string') {
      where.type = { contains: type, mode: 'insensitive' }
    }
    if (manufacturer && typeof manufacturer === 'string') {
      where.manufacturer = { contains: manufacturer, mode: 'insensitive' }
    }

    const [aircraft, total] = await Promise.all([
      prisma.aircraft.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { manufacturer: 'asc' }
      }),
      prisma.aircraft.count({ where })
    ])

    const totalPages = Math.ceil(total / Number(limit))

    const response: ApiResponse<typeof aircraft> = {
      success: true,
      data: aircraft,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      }
    }

    res.status(200).json(response)
  } catch (error: any) {
    console.error('Aircraft list error:', error)
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get aircraft list',
      message: 'An error occurred while fetching aircraft'
    })
  }
} 