@echo off
setlocal enabledelayedexpansion

echo Flight Route Optimizer Setup
echo ================================

REM Check if Node.js is installed
echo [INFO] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ first.
    echo [INFO] Download from: https://nodejs.org/
    pause
    exit /b 1
) else (
    echo [SUCCESS] Node.js is installed
)

REM Check if npm is installed
echo [INFO] Checking npm installation...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed. Please install npm first.
    pause
    exit /b 1
) else (
    echo [SUCCESS] npm is installed
)

REM Check if Docker is installed
echo [INFO] Checking Docker installation...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Docker is not installed. You'll need to install PostgreSQL and Redis manually.
    echo [INFO] Download Docker Desktop from: https://www.docker.com/products/docker-desktop/
) else (
    echo [SUCCESS] Docker is installed
)

echo [INFO] Installing client dependencies...
cd /d client
if %errorlevel% neq 0 (
    echo [ERROR] Failed to navigate to client directory
    pause
    exit /b 1
)
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install client dependencies
    cd /d ..
    pause
    exit /b 1
)
echo [SUCCESS] Client dependencies installed
cd /d ..

echo [INFO] Installing server dependencies...
cd /d server
if %errorlevel% neq 0 (
    echo [ERROR] Failed to navigate to server directory
    pause
    exit /b 1
)
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install server dependencies
    cd /d ..
    pause
    exit /b 1
)
echo [SUCCESS] Server dependencies installed
cd /d ..

echo [INFO] Setting up environment files...

REM Create server .env if it doesn't exist
if not exist "server\.env" (
    if exist "server\env.example" (
        copy "server\env.example" "server\.env" >nul 2>&1
        if %errorlevel% equ 0 (
            echo [SUCCESS] Created server/.env from template
        ) else (
            echo [ERROR] Failed to create server/.env
        )
    ) else (
        echo [WARNING] server/env.example not found, skipping server/.env creation
    )
) else (
    echo [WARNING] server/.env already exists, skipping...
)

REM Create client .env if it doesn't exist
if not exist "client\.env" (
    (
        echo VITE_API_URL=http://localhost:3001/api
        echo VITE_APP_NAME=Flight Route Optimizer
        echo VITE_APP_VERSION=1.0.0
    ) > "client\.env" 2>nul
    if %errorlevel% equ 0 (
        echo [SUCCESS] Created client/.env
    ) else (
        echo [ERROR] Failed to create client/.env
    )
) else (
    echo [WARNING] client/.env already exists, skipping...
)

echo [INFO] Starting Docker services...
docker-compose --version >nul 2>&1
if %errorlevel% equ 0 (
    docker-compose up -d
    if %errorlevel% equ 0 (
        echo [SUCCESS] Docker services started
        echo [INFO] Waiting for services to be ready...
        timeout /t 10 /nobreak >nul 2>&1
    ) else (
        echo [ERROR] Failed to start Docker services
        echo [INFO] Please check your docker-compose.yml file
    )
) else (
    echo [WARNING] Docker Compose not available. Please start PostgreSQL and Redis manually.
)

echo [INFO] Setting up database...
cd /d server
if %errorlevel% neq 0 (
    echo [ERROR] Failed to navigate to server directory
    pause
    exit /b 1
)

echo [INFO] Generating Prisma client...
call npm run db:generate
if %errorlevel% neq 0 (
    echo [WARNING] Failed to generate Prisma client - continuing anyway
)

echo [INFO] Pushing database schema...
call npm run db:push
if %errorlevel% neq 0 (
    echo [WARNING] Failed to push database schema - continuing anyway
)

echo [INFO] Seeding database...
call npm run db:seed
if %errorlevel% neq 0 (
    echo [WARNING] Failed to seed database - continuing anyway
)

cd /d ..

echo [INFO] Building client...
cd /d client
if %errorlevel% neq 0 (
    echo [ERROR] Failed to navigate to client directory
    pause
    exit /b 1
)

call npm run build
if %errorlevel% neq 0 (
    echo [WARNING] Failed to build client - continuing anyway
)

cd /d ..

echo.
echo Setup completed!
echo ================================
echo.
echo Next steps:
echo.
echo 1. Start the development servers:
echo    Terminal 1: cd server && npm run dev
echo    Terminal 2: cd client && npm run dev
echo.
echo 2. Access the application:
echo    Frontend: http://localhost:5173
echo    Backend API: http://localhost:3001
echo    API Documentation: http://localhost:3001/api/docs
echo.
echo 3. Default login credentials:
echo    Email: demo@example.com
echo    Password: password123
echo.
echo 4. Useful commands:
echo    - View database: cd server && npm run db:studio
echo    - Reset database: cd server && npm run db:seed
echo    - Stop services: docker-compose down
echo.

echo Press any key to exit...
pause >nul 