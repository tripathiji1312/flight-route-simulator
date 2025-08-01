import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { optimizeFlightRoute } from '@/services/routeOptimization'

const prisma = new PrismaClient()

export const getRoutes = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10
    const skip = (page - 1) * limit

    const routes = await prisma.route.findMany({
      where: { userId },
      include: {
        origin: true,
        destination: true,
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    })

    const total = await prisma.route.count({
      where: { userId },
    })

    res.json({
      success: true,
      data: routes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get routes error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
}

export const getRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.user?.id

    const route = await prisma.route.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        origin: true,
        destination: true,
      },
    })

    if (!route) {
      return res.status(404).json({
        success: false,
        error: 'Route not found',
      })
    }

    res.json({
      success: true,
      data: route,
    })
  } catch (error) {
    console.error('Get route error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
}

export const createRoute = async (req: Request, res: Response) => {
  try {
    const { origin, destination, constraints, preferences } = req.body
    const userId = req.user?.id

    // Find airports
    const originAirport = await prisma.airport.findUnique({
      where: { code: origin },
    })

    const destinationAirport = await prisma.airport.findUnique({
      where: { code: destination },
    })

    if (!originAirport || !destinationAirport) {
      return res.status(400).json({
        success: false,
        error: 'Invalid airport codes',
      })
    }

    // Optimize route
    const optimizedRoute = await optimizeFlightRoute(
      originAirport,
      destinationAirport,
      constraints,
      preferences
    )

    // Save route to database
    const route = await prisma.route.create({
      data: {
        originId: originAirport.id,
        destinationId: destinationAirport.id,
        distance: optimizedRoute.distance,
        duration: optimizedRoute.duration,
        fuelConsumption: optimizedRoute.fuelConsumption,
        cost: optimizedRoute.cost,
        waypoints: optimizedRoute.waypoints,
        userId: userId!,
      },
      include: {
        origin: true,
        destination: true,
      },
    })

    res.status(201).json({
      success: true,
      data: route,
    })
  } catch (error) {
    console.error('Create route error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
}

export const optimizeRoute = async (req: Request, res: Response) => {
  try {
    const { origin, destination, constraints, preferences } = req.body

    // Find airports
    const originAirport = await prisma.airport.findUnique({
      where: { code: origin },
    })

    const destinationAirport = await prisma.airport.findUnique({
      where: { code: destination },
    })

    if (!originAirport || !destinationAirport) {
      return res.status(400).json({
        success: false,
        error: 'Invalid airport codes',
      })
    }

    // Optimize route
    const optimizedRoute = await optimizeFlightRoute(
      originAirport,
      destinationAirport,
      constraints,
      preferences
    )

    res.json({
      success: true,
      data: {
        origin: originAirport,
        destination: destinationAirport,
        ...optimizedRoute,
      },
    })
  } catch (error) {
    console.error('Optimize route error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
}

export const deleteRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.user?.id

    const route = await prisma.route.findFirst({
      where: {
        id,
        userId,
      },
    })

    if (!route) {
      return res.status(404).json({
        success: false,
        error: 'Route not found',
      })
    }

    await prisma.route.delete({
      where: { id },
    })

    res.json({
      success: true,
      message: 'Route deleted successfully',
    })
  } catch (error) {
    console.error('Delete route error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
} 