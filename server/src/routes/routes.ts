import { Router } from 'express'
import { body } from 'express-validator'
import { 
  getRoutes, 
  getRoute, 
  createRoute, 
  optimizeRoute, 
  deleteRoute 
} from '@/controllers/routes'
import { validateRequest } from '@/middleware/validation'
import { authenticateToken } from '@/middleware/auth'

const router = Router()

// All routes require authentication
router.use(authenticateToken)

/**
 * @swagger
 * /routes:
 *   get:
 *     summary: Get all routes for the authenticated user
 *     tags: [Routes]
 *     security:
 *       - bearerAuth: []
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
 *     responses:
 *       200:
 *         description: Routes retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/', getRoutes)

/**
 * @swagger
 * /routes/{id}:
 *   get:
 *     summary: Get a specific route by ID
 *     tags: [Routes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Route ID
 *     responses:
 *       200:
 *         description: Route retrieved successfully
 *       404:
 *         description: Route not found
 */
router.get('/:id', getRoute)

/**
 * @swagger
 * /routes:
 *   post:
 *     summary: Create a new route
 *     tags: [Routes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - origin
 *               - destination
 *             properties:
 *               origin:
 *                 type: string
 *               destination:
 *                 type: string
 *               constraints:
 *                 type: object
 *               preferences:
 *                 type: object
 *     responses:
 *       201:
 *         description: Route created successfully
 *       400:
 *         description: Validation error
 */
router.post(
  '/',
  [
    body('origin').notEmpty().withMessage('Origin airport is required'),
    body('destination').notEmpty().withMessage('Destination airport is required'),
    validateRequest,
  ],
  createRoute
)

/**
 * @swagger
 * /routes/optimize:
 *   post:
 *     summary: Optimize a flight route
 *     tags: [Routes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - origin
 *               - destination
 *             properties:
 *               origin:
 *                 type: string
 *               destination:
 *                 type: string
 *               constraints:
 *                 type: object
 *               preferences:
 *                 type: object
 *     responses:
 *       200:
 *         description: Route optimized successfully
 *       400:
 *         description: Validation error
 */
router.post(
  '/optimize',
  [
    body('origin').notEmpty().withMessage('Origin airport is required'),
    body('destination').notEmpty().withMessage('Destination airport is required'),
    validateRequest,
  ],
  optimizeRoute
)

/**
 * @swagger
 * /routes/{id}:
 *   delete:
 *     summary: Delete a route
 *     tags: [Routes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Route ID
 *     responses:
 *       200:
 *         description: Route deleted successfully
 *       404:
 *         description: Route not found
 */
router.delete('/:id', deleteRoute)

export default router 