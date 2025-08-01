# Development Guide

This guide provides comprehensive information for developers working on the Flight Route Optimizer project.

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Project Overview

The Flight Route Optimizer is a full-stack web application that provides advanced flight route optimization with 3D visualization. The application uses modern web technologies and follows best practices for scalability and maintainability.

### Key Features

- **3D Globe Visualization**: Interactive 3D globe using Three.js
- **Route Optimization**: Advanced algorithms for finding optimal flight paths
- **Real-time Updates**: Live route updates and optimization
- **User Authentication**: Secure JWT-based authentication
- **Caching**: Redis-powered caching for improved performance
- **Database**: PostgreSQL with Prisma ORM for data persistence

## Architecture

### Frontend Architecture

```
client/
├── src/
│   ├── components/     # Reusable React components
│   ├── pages/         # Page-level components
│   ├── stores/        # Zustand state management
│   ├── types/         # TypeScript type definitions
│   ├── utils/         # Utility functions and helpers
│   └── hooks/         # Custom React hooks
```

**Key Technologies:**
- React 18 with TypeScript
- Vite for build tooling
- Three.js for 3D visualization
- Tailwind CSS for styling
- Zustand for state management
- React Query for data fetching
- React Hook Form for form management

### Backend Architecture

```
server/
├── src/
│   ├── controllers/   # Request handlers
│   ├── middleware/    # Express middleware
│   ├── routes/        # API route definitions
│   ├── services/      # Business logic
│   ├── utils/         # Utility functions
│   └── scripts/       # Database scripts
├── prisma/           # Database schema and migrations
```

**Key Technologies:**
- Node.js with Express
- TypeScript
- PostgreSQL with Prisma ORM
- Redis for caching
- JWT for authentication
- Swagger for API documentation

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Git

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd flight-route-optimizer
   ```

2. **Run the setup script**
   ```bash
   # On Linux/macOS
   chmod +x setup.sh
   ./setup.sh
   
   # On Windows
   setup.bat
   ```

3. **Start development servers**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev
   
   # Terminal 2 - Frontend
   cd client
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/api/docs

### Manual Setup

If you prefer to set up manually:

1. **Install dependencies**
   ```bash
   cd client && npm install
   cd ../server && npm install
   ```

2. **Set up environment files**
   ```bash
   cp server/.env.example server/.env
   # Edit server/.env with your configuration
   ```

3. **Start services**
   ```bash
   docker-compose up -d
   ```

4. **Set up database**
   ```bash
   cd server
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

## Project Structure

### Frontend Structure

```
client/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable components
│   │   ├── Layout.tsx   # Main layout component
│   │   ├── Navbar.tsx   # Navigation bar
│   │   ├── Sidebar.tsx  # Sidebar navigation
│   │   └── ProtectedRoute.tsx # Auth protection
│   ├── pages/           # Page components
│   │   ├── Home.tsx     # Landing page
│   │   ├── Globe.tsx    # 3D globe visualization
│   │   ├── Routes.tsx   # Routes management
│   │   ├── Settings.tsx # User settings
│   │   ├── Login.tsx    # Login page
│   │   └── Register.tsx # Registration page
│   ├── stores/          # State management
│   │   ├── authStore.ts # Authentication state
│   │   └── routeStore.ts # Route state
│   ├── types/           # TypeScript types
│   │   ├── auth.ts      # Auth-related types
│   │   └── route.ts     # Route-related types
│   ├── utils/           # Utility functions
│   │   ├── api.ts       # API client configuration
│   │   ├── cn.ts        # Class name utility
│   │   └── constants.ts # Application constants
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles
├── package.json         # Dependencies and scripts
├── vite.config.ts       # Vite configuration
├── tailwind.config.js   # Tailwind CSS configuration
└── tsconfig.json        # TypeScript configuration
```

### Backend Structure

```
server/
├── src/
│   ├── controllers/     # Request handlers
│   │   ├── auth.ts      # Authentication controllers
│   │   ├── routes.ts    # Route controllers
│   │   ├── airports.ts  # Airport controllers
│   │   └── aircraft.ts  # Aircraft controllers
│   ├── middleware/      # Express middleware
│   │   ├── auth.ts      # JWT authentication
│   │   ├── errorHandler.ts # Error handling
│   │   ├── notFound.ts  # 404 handler
│   │   └── validation.ts # Request validation
│   ├── routes/          # API routes
│   │   ├── auth.ts      # Auth routes
│   │   ├── routes.ts    # Route routes
│   │   ├── airports.ts  # Airport routes
│   │   └── aircraft.ts  # Aircraft routes
│   ├── services/        # Business logic
│   │   └── routeOptimization.ts # Route optimization
│   ├── scripts/         # Database scripts
│   │   └── seed.ts      # Database seeding
│   ├── utils/           # Utility functions
│   └── index.ts         # Server entry point
├── prisma/
│   └── schema.prisma    # Database schema
├── package.json         # Dependencies and scripts
└── tsconfig.json        # TypeScript configuration
```

## Development Workflow

### Code Style and Standards

- **TypeScript**: Strict mode enabled, no `any` types
- **ESLint**: Configured for React and TypeScript
- **Prettier**: Code formatting
- **Conventional Commits**: Git commit message format

### Git Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and commit**
   ```bash
   git add .
   git commit -m "feat: add new route optimization algorithm"
   ```

3. **Push and create pull request**
   ```bash
   git push origin feature/your-feature-name
   ```

### Development Commands

#### Frontend (client/)
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

#### Backend (server/)
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed database
```

### Database Management

#### Prisma Commands
```bash
# Generate Prisma client
npx prisma generate

# Push schema changes
npx prisma db push

# Create migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
```

#### Database Seeding
```bash
# Seed with sample data
npm run db:seed

# Custom seed script
npx tsx src/scripts/seed.ts
```

## API Documentation

The API documentation is automatically generated using Swagger and available at:
- Development: http://localhost:3001/api/docs
- Production: https://your-domain.com/api/docs

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/profile` - Get user profile

#### Routes
- `GET /api/routes` - Get user routes
- `POST /api/routes` - Create new route
- `GET /api/routes/:id` - Get specific route
- `PUT /api/routes/:id` - Update route
- `DELETE /api/routes/:id` - Delete route
- `POST /api/routes/:id/optimize` - Optimize route

#### Airports
- `GET /api/airports` - Get airports with pagination
- `GET /api/airports/:code` - Get airport by code
- `GET /api/airports/search` - Search airports

#### Aircraft
- `GET /api/aircraft` - Get all aircraft
- `GET /api/aircraft/:id` - Get aircraft by ID

### Request/Response Format

All API responses follow this format:
```json
{
  "success": true,
  "data": { ... },
  "pagination": { ... } // Optional
}
```

Error responses:
```json
{
  "success": false,
  "error": "Error message",
  "details": [ ... ] // Optional validation details
}
```

## Database Schema

### Core Tables

#### Users
```sql
users (
  id: String (CUID)
  email: String (unique)
  name: String
  password: String (hashed)
  createdAt: DateTime
  updatedAt: DateTime
)
```

#### Airports
```sql
airports (
  id: String (CUID)
  code: String (unique)
  name: String
  city: String
  country: String
  latitude: Float
  longitude: Float
  altitude: Float
  createdAt: DateTime
  updatedAt: DateTime
)
```

#### Routes
```sql
routes (
  id: String (CUID)
  originId: String (FK to airports)
  destinationId: String (FK to airports)
  distance: Float
  duration: Float
  fuelConsumption: Float
  cost: Float
  waypoints: Json
  userId: String (FK to users)
  createdAt: DateTime
  updatedAt: DateTime
)
```

#### Aircraft
```sql
aircraft (
  id: String (CUID)
  type: String
  manufacturer: String
  model: String
  maxRange: Float
  maxAltitude: Float
  fuelCapacity: Float
  cruiseSpeed: Float
  fuelConsumption: Float
  createdAt: DateTime
  updatedAt: DateTime
)
```

## Testing

### Frontend Testing
```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Backend Testing
```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run integration tests
npm run test:integration
```

### API Testing
Use tools like Postman or curl to test API endpoints:

```bash
# Test login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"password123"}'
```

## Deployment

### Environment Variables

#### Frontend (.env)
```env
VITE_API_URL=https://your-api-domain.com/api
VITE_APP_NAME=Flight Route Optimizer
VITE_APP_VERSION=1.0.0
```

#### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@host:port/database
REDIS_URL=redis://host:port
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com
```

### Production Build

#### Frontend
```bash
cd client
npm run build
# Deploy dist/ folder to your hosting service
```

#### Backend
```bash
cd server
npm run build
npm start
# Or use PM2: pm2 start dist/index.js
```

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

## Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check database connection
cd server
npx prisma db push
```

#### Redis Connection Issues
```bash
# Check if Redis is running
docker ps | grep redis

# Test Redis connection
redis-cli ping
```

#### Port Conflicts
```bash
# Check what's using port 3001
lsof -i :3001

# Check what's using port 5173
lsof -i :5173
```

#### Build Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Prisma cache
npx prisma generate
```

### Debug Mode

#### Frontend Debug
```bash
# Enable React DevTools
# Install React Developer Tools browser extension
```

#### Backend Debug
```bash
# Enable debug logging
DEBUG=* npm run dev

# Use VS Code debugger
# Add breakpoints and run with F5
```

### Performance Optimization

#### Frontend
- Use React.memo for expensive components
- Implement code splitting with React.lazy
- Optimize bundle size with tree shaking
- Use React Query for efficient data fetching

#### Backend
- Implement Redis caching for expensive operations
- Use database indexes for frequently queried fields
- Implement rate limiting for API endpoints
- Use compression middleware

### Security Best Practices

- Never commit sensitive data to version control
- Use environment variables for configuration
- Implement proper input validation
- Use HTTPS in production
- Regularly update dependencies
- Implement rate limiting
- Use secure session management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Ensure all tests pass
6. Submit a pull request

### Code Review Checklist

- [ ] Code follows project style guidelines
- [ ] TypeScript types are properly defined
- [ ] Error handling is implemented
- [ ] Tests are included for new features
- [ ] Documentation is updated
- [ ] No console.log statements in production code
- [ ] Security considerations are addressed

## Support

For questions and support:
- Create an issue on GitHub
- Check the documentation
- Review the troubleshooting section
- Contact the development team

---

This development guide is a living document. Please update it as the project evolves. 