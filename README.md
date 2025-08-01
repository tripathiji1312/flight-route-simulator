# Flight Route Optimizer

A full-stack application for optimizing flight routes with 3D globe visualization.

## Features

- **3D Globe Visualization**: Interactive 3D globe using Three.js
- **Route Optimization**: Advanced algorithms for finding optimal flight paths
- **Real-time Updates**: Live route updates and optimization
- **User Authentication**: Secure JWT-based authentication
- **Caching**: Redis-powered caching for improved performance
- **Database**: PostgreSQL with Prisma ORM for data persistence

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Three.js for 3D visualization
- Tailwind CSS for styling
- React Router for navigation
- Zustand for state management

### Backend
- Node.js with Express
- TypeScript
- PostgreSQL with Prisma ORM
- Redis for caching
- JWT authentication

## Project Structure

```
flight-route-optimizer/
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── stores/       # Zustand stores
│   │   ├── types/        # TypeScript types
│   │   └── utils/        # Utility functions
│   ├── public/           # Static assets
│   └── package.json
├── server/               # Express backend
│   ├── src/
│   │   ├── controllers/  # Route controllers
│   │   ├── middleware/   # Express middleware
│   │   ├── models/       # Database models
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── utils/        # Utility functions
│   ├── prisma/           # Database schema
│   └── package.json
├── shared/               # Shared types/utilities
├── docker-compose.yml    # Local development
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- Docker and Docker Compose
- Git

### Quick Start (Recommended)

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
   cd server && npm run dev
   
   # Terminal 2 - Frontend
   cd client && npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/api/docs

### Manual Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd flight-route-optimizer
   ```

2. **Start the development environment**
   ```bash
   docker-compose up -d
   ```

3. **Install dependencies**
   ```bash
   # Install frontend dependencies
   cd client && npm install
   
   # Install backend dependencies
   cd ../server && npm install
   ```

4. **Set up environment files**
   ```bash
   cp server/.env.example server/.env
   # Edit server/.env with your configuration
   ```

5. **Set up the database**
   ```bash
   cd server
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

6. **Start the development servers**
   ```bash
   # Terminal 1 - Start backend
   cd server && npm run dev
   
   # Terminal 2 - Start frontend
   cd client && npm run dev
   ```

### Default Login Credentials

- **Email**: demo@example.com
- **Password**: password123

## Development

### Frontend Development
```bash
cd client
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Backend Development
```bash
cd server
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
```

### Database Management
```bash
cd server
npx prisma studio    # Open Prisma Studio
npx prisma migrate   # Run migrations
npx prisma generate  # Generate Prisma client
```

## API Documentation

The API documentation is available at `/api/docs` when the server is running.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License 