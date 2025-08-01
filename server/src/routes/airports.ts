import { Router } from 'express'
import { query } from 'express-validator'
import { getAirports, getAirport, searchAirports } from '@/controllers/airports'
import { validateRequest } from '@/middleware/validation'

const router = Router()

/**
 * @swagger
 * /airports:
 *   get:
 *     summary: Get all airports with pagination
 *     tags: [Airports]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page
 *       - in: query
 *         name: country
 *         schema:
 *           type: string
 *         description: Filter by country
 *     responses:
 *       200:
 *         description: Airports retrieved successfully
 */
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequest,
  ],
  getAirports
)

/**
 * @swagger
 * /airports/search:
 *   get:
 *     summary: Search airports by code or name
 *     tags: [Airports]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query
 *     responses:
 *       200:
 *         description: Search results
 *       400:
 *         description: Search query required
 */
router.get(
  '/search',
  [
    query('q').notEmpty().withMessage('Search query is required'),
    validateRequest,
  ],
  searchAirports
)

/**
 * @swagger
 * /airports/{code}:
 *   get:
 *     summary: Get airport by code
 *     tags: [Airports]
 *     parameters:
 *       - in: path
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *         description: Airport code
 *     responses:
 *       200:
 *         description: Airport retrieved successfully
 *       404:
 *         description: Airport not found
 */
router.get('/:code', getAirport)

export default router 