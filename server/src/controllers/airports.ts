import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const getAirports = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10
    const country = req.query.country as string
    const skip = (page - 1) * limit

    const where = country ? { country: { contains: country, mode: 'insensitive' } } : {}

    const airports = await prisma.airport.findMany({
      where,
      skip,
      take: limit,
      orderBy: { name: 'asc' },
    })

    const total = await prisma.airport.count({ where })

    res.json({
      success: true,
      data: airports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get airports error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
}

export const searchAirports = async (req: Request, res: Response) => {
  try {
    const { q } = req.query
    const query = q as string

    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters long',
      })
    }

    const airports = await prisma.airport.findMany({
      where: {
        OR: [
          { code: { contains: query.toUpperCase(), mode: 'insensitive' } },
          { name: { contains: query, mode: 'insensitive' } },
          { city: { contains: query, mode: 'insensitive' } },
          { country: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 20,
      orderBy: { name: 'asc' },
    })

    res.json({
      success: true,
      data: airports,
    })
  } catch (error) {
    console.error('Search airports error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
}

export const getAirport = async (req: Request, res: Response) => {
  try {
    const { code } = req.params

    const airport = await prisma.airport.findUnique({
      where: { code: code.toUpperCase() },
    })

    if (!airport) {
      return res.status(404).json({
        success: false,
        error: 'Airport not found',
      })
    }

    res.json({
      success: true,
      data: airport,
    })
  } catch (error) {
    console.error('Get airport error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
} 