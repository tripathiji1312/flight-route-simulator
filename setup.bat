@echo off
setlocal enabledelayedexpansion

echo 🚀 Flight Route Optimizer Setup
echo ================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed. Please install npm first.
    pause
    exit /b 1
)

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Docker is not installed. You'll need to install PostgreSQL and Redis manually.
)

echo [INFO] Installing client dependencies...
cd client
call npm install
cd ..

echo [INFO] Installing server dependencies...
cd server
call npm install
cd ..

echo [INFO] Setting up environment files...

REM Create server .env if it doesn't exist
if not exist "server\.env" (
    copy "server\.env.example" "server\.env" >nul
    echo [SUCCESS] Created server/.env from template
) else (
    echo [WARNING] server/.env already exists, skipping...
)

REM Create client .env if it doesn't exist
if not exist "client\.env" (
    (
        echo VITE_API_URL=http://localhost:3001/api
        echo VITE_APP_NAME=Flight Route Optimizer
        echo VITE_APP_VERSION=1.0.0
    ) > client\.env
    echo [SUCCESS] Created client/.env
) else (
    echo [WARNING] client/.env already exists, skipping...
)

echo [INFO] Starting Docker services...
docker-compose up -d
if %errorlevel% equ 0 (
    echo [SUCCESS] Docker services started
    echo [INFO] Waiting for services to be ready...
    timeout /t 10 /nobreak >nul
) else (
    echo [WARNING] Docker Compose not available. Please start PostgreSQL and Redis manually.
)

echo [INFO] Setting up database...
cd server
call npm run db:generate
call npm run db:push
call npm run db:seed
cd ..

echo [INFO] Building client...
cd client
call npm run build
cd ..

echo.
echo 🎉 Setup completed successfully!
echo ================================
echo.
echo Next steps:
echo.
echo 1. Start the development servers:
echo    Terminal 1: cd server ^&^& npm run dev
echo    Terminal 2: cd client ^&^& npm run dev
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
echo    - View database: cd server ^&^& npm run db:studio
echo    - Reset database: cd server ^&^& npm run db:seed
echo    - Stop services: docker-compose down
echo.

pause 