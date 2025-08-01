import { Router } from 'express'
import {
  optimizeRoute,
  searchAirports,
  getWeatherData,
  createFlightPlan,
  getRouteAnalysis,
  getAircraft
} from '../controllers/routeOptimization'
import {
  validateRouteOptimization,
  validateAirportSearch,
  validateWeatherData,
  validateFlightPlan,
  validateRouteAnalysis,
  validateAircraftList
} from '../utils/validation'
import { authenticateToken } from '../middleware/auth'

const router = Router()

/**
 * @swagger
 * /routes/optimize:
 *   post:
 *     summary: Optimize flight route with multiple algorithms
 *     tags: [Route Optimization]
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
 *               - preferences
 *             properties:
 *               origin:
 *                 type: string
 *                 description: Origin airport code (3 characters)
 *                 example: "JFK"
 *               destination:
 *                 type: string
 *                 description: Destination airport code (3 characters)
 *                 example: "LHR"
 *               aircraftId:
 *                 type: string
 *                 description: Aircraft ID (optional)
 *               preferences:
 *                 type: object
 *                 properties:
 *                   prioritizeTime:
 *                     type: boolean
 *                     description: Prioritize time efficiency
 *                   prioritizeFuel:
 *                     type: boolean
 *                     description: Prioritize fuel efficiency
 *                   prioritizeCost:
 *                     type: boolean
 *                     description: Prioritize cost efficiency
 *                   avoidWeather:
 *                     type: boolean
 *                     description: Avoid adverse weather conditions
 *                   preferDirect:
 *                     type: boolean
 *                     description: Prefer direct routes
 *                   maxDistance:
 *                     type: number
 *                     description: Maximum distance in kilometers
 *                   maxDuration:
 *                     type: number
 *                     description: Maximum duration in hours
 *                   maxCost:
 *                     type: number
 *                     description: Maximum cost in USD
 *               date:
 *                 type: string
 *                 format: date-time
 *                 description: Flight date (optional)
 *               passengers:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 1000
 *                 description: Number of passengers
 *               cargo:
 *                 type: number
 *                 minimum: 0
 *                 description: Cargo weight in kg
 *     responses:
 *       200:
 *         description: Route optimization completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     routes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           algorithm:
 *                             type: string
 *                           totalDistance:
 *                             type: number
 *                           totalDuration:
 *                             type: number
 *                           totalFuelConsumption:
 *                             type: number
 *                           totalCost:
 *                             type: number
 *                     comparison:
 *                       type: object
 *                       properties:
 *                         bestTime:
 *                           type: string
 *                         bestFuel:
 *                           type: string
 *                         bestCost:
 *                           type: string
 *                         recommended:
 *                           type: string
 *       400:
 *         description: Validation error or invalid request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/optimize', authenticateToken, validateRouteOptimization, optimizeRoute)

/**
 * @swagger
 * /airports/search:
 *   get:
 *     summary: Search airports by code, name, city, or country
 *     tags: [Airports]
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Search term
 *         example: "JFK"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of results per page
 *       - in: query
 *         name: country
 *         schema:
 *           type: string
 *         description: Filter by country
 *     responses:
 *       200:
 *         description: Airports found successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Internal server error
 */
router.get('/airports/search', validateAirportSearch, searchAirports)

/**
 * @swagger
 * /weather/{lat}/{lon}:
 *   get:
 *     summary: Get weather data for specific coordinates
 *     tags: [Weather]
 *     parameters:
 *       - in: path
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *           minimum: -90
 *           maximum: 90
 *         description: Latitude
 *         example: 40.7128
 *       - in: path
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *           minimum: -180
 *           maximum: 180
 *         description: Longitude
 *         example: -74.0060
 *     responses:
 *       200:
 *         description: Weather data retrieved successfully
 *       400:
 *         description: Invalid coordinates
 *       500:
 *         description: Internal server error
 */
router.get('/weather/:lat/:lon', validateWeatherData, getWeatherData)

/**
 * @swagger
 * /flights/plan:
 *   post:
 *     summary: Create a new flight plan
 *     tags: [Flight Plans]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - routeId
 *               - aircraftId
 *               - departureTime
 *               - arrivalTime
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 100
 *                 description: Flight plan name
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 description: Flight plan description
 *               routeId:
 *                 type: string
 *                 description: Route ID
 *               aircraftId:
 *                 type: string
 *                 description: Aircraft ID
 *               passengers:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 1000
 *                 default: 0
 *                 description: Number of passengers
 *               cargo:
 *                 type: number
 *                 minimum: 0
 *                 default: 0
 *                 description: Cargo weight in kg
 *               departureTime:
 *                 type: string
 *                 format: date-time
 *                 description: Departure time
 *               arrivalTime:
 *                 type: string
 *                 format: date-time
 *                 description: Arrival time
 *     responses:
 *       201:
 *         description: Flight plan created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Route or aircraft not found
 *       500:
 *         description: Internal server error
 */
router.post('/flights/plan', authenticateToken, validateFlightPlan, createFlightPlan)

/**
 * @swagger
 * /flights/{id}/analysis:
 *   get:
 *     summary: Get detailed analysis for a specific route
 *     tags: [Route Analysis]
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
 *         description: Route analysis retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Route not found
 *       500:
 *         description: Internal server error
 */
router.get('/flights/:id/analysis', authenticateToken, validateRouteAnalysis, getRouteAnalysis)

/**
 * @swagger
 * /aircraft:
 *   get:
 *     summary: List available aircraft with filtering
 *     tags: [Aircraft]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: Filter by aircraft type
 *       - in: query
 *         name: manufacturer
 *         schema:
 *           type: string
 *         description: Filter by manufacturer
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of results per page
 *     responses:
 *       200:
 *         description: Aircraft list retrieved successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Internal server error
 */
router.get('/aircraft', validateAircraftList, getAircraft)

export default router 