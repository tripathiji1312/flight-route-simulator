import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const getAircraft = async (req: Request, res: Response) => {
  try {
    const aircraft = await prisma.aircraft.findMany({
      orderBy: { manufacturer: 'asc' },
    })

    res.json({
      success: true,
      data: aircraft,
    })
  } catch (error) {
    console.error('Get aircraft error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
}

export const getAircraftById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    const aircraft = await prisma.aircraft.findUnique({
      where: { id },
    })

    if (!aircraft) {
      return res.status(404).json({
        success: false,
        error: 'Aircraft not found',
      })
    }

    res.json({
      success: true,
      data: aircraft,
    })
  } catch (error) {
    console.error('Get aircraft by ID error:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    })
  }
} 