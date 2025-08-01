import { Router } from 'express'
import { getAircraft, getAircraftById } from '@/controllers/aircraft'

const router = Router()

/**
 * @swagger
 * /aircraft:
 *   get:
 *     summary: Get all aircraft
 *     tags: [Aircraft]
 *     responses:
 *       200:
 *         description: Aircraft retrieved successfully
 */
router.get('/', getAircraft)

/**
 * @swagger
 * /aircraft/{id}:
 *   get:
 *     summary: Get aircraft by ID
 *     tags: [Aircraft]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Aircraft ID
 *     responses:
 *       200:
 *         description: Aircraft retrieved successfully
 *       404:
 *         description: Aircraft not found
 */
router.get('/:id', getAircraftById)

export default router 