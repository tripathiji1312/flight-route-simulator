#!/bin/bash

# Flight Route Optimizer Setup Script
# This script will set up the entire project including dependencies, database, and environment

set -e

echo "🚀 Flight Route Optimizer Setup"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_requirements() {
    print_status "Checking system requirements..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_warning "Docker is not installed. You'll need to install PostgreSQL and Redis manually."
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_warning "Docker Compose is not installed. You'll need to start services manually."
    fi
    
    print_success "System requirements check completed"
}

# Install client dependencies
install_client() {
    print_status "Installing client dependencies..."
    cd client
    npm install
    cd ..
    print_success "Client dependencies installed"
}

# Install server dependencies
install_server() {
    print_status "Installing server dependencies..."
    cd server
    npm install
    cd ..
    print_success "Server dependencies installed"
}

# Setup environment files
setup_environment() {
    print_status "Setting up environment files..."
    
    # Create server .env if it doesn't exist
    if [ ! -f "server/.env" ]; then
        if [ -f "server/env.example" ]; then
            cp server/env.example server/.env
            print_success "Created server/.env from template"
        else
            print_warning "server/env.example not found, skipping server/.env creation"
        fi
    else
        print_warning "server/.env already exists, skipping..."
    fi
    
    # Create client .env if it doesn't exist
    if [ ! -f "client/.env" ]; then
        cat > client/.env << EOF
VITE_API_URL=http://localhost:3001/api
VITE_APP_NAME=Flight Route Optimizer
VITE_APP_VERSION=1.0.0
EOF
        print_success "Created client/.env"
    else
        print_warning "client/.env already exists, skipping..."
    fi
}

# Start Docker services
start_services() {
    print_status "Starting Docker services..."
    
    if command -v docker-compose &> /dev/null; then
        docker-compose up -d
        print_success "Docker services started"
        
        # Wait for services to be ready
        print_status "Waiting for services to be ready..."
        sleep 10
    else
        print_warning "Docker Compose not available. Please start PostgreSQL and Redis manually."
    fi
}

# Setup database
setup_database() {
    print_status "Setting up database..."
    cd server
    
    # Generate Prisma client
    npm run db:generate
    
    # Push database schema
    npm run db:push
    
    # Seed database
    npm run db:seed
    
    cd ..
    print_success "Database setup completed"
}

# Build client
build_client() {
    print_status "Building client..."
    cd client
    npm run build
    cd ..
    print_success "Client built successfully"
}

# Display next steps
show_next_steps() {
    echo ""
    echo "🎉 Setup completed successfully!"
    echo "================================"
    echo ""
    echo "Next steps:"
    echo ""
    echo "1. Start the development servers:"
    echo "   Terminal 1: cd server && npm run dev"
    echo "   Terminal 2: cd client && npm run dev"
    echo ""
    echo "2. Access the application:"
    echo "   Frontend: http://localhost:5173"
    echo "   Backend API: http://localhost:3001"
    echo "   API Documentation: http://localhost:3001/api/docs"
    echo ""
    echo "3. Default login credentials:"
    echo "   Email: demo@example.com"
    echo "   Password: password123"
    echo ""
    echo "4. Useful commands:"
    echo "   - View database: cd server && npm run db:studio"
    echo "   - Reset database: cd server && npm run db:seed"
    echo "   - Stop services: docker-compose down"
    echo ""
}

# Main setup function
main() {
    check_requirements
    install_client
    install_server
    setup_environment
    start_services
    setup_database
    build_client
    show_next_steps
}

# Run main function
main "$@" 