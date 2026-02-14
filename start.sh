#!/bin/bash

# InsightForge Quick Start Script
# This script helps you start the development environment

set -e

echo "🚀 InsightForge Development Setup"
echo "=================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed."
    echo "   Please install Docker first: https://docs.docker.com/get-docker/"
    echo ""
    echo "   For now, you can run the apps without Docker services."
    echo "   You'll need to install PostgreSQL and Redis manually."
    echo ""
    SKIP_DOCKER=true
else
    echo "✅ Docker found"
    SKIP_DOCKER=false
fi

echo ""

# Start Docker services if available
if [ "$SKIP_DOCKER" = false ]; then
    echo "📦 Starting PostgreSQL and Redis..."
    docker compose up -d
    echo "✅ Services started"
    echo ""
fi

# Backend setup
echo "🔧 Setting up backend..."
cd backend
if [ ! -d "node_modules" ]; then
    echo "   Installing dependencies..."
    npm install
fi
echo "✅ Backend ready"
cd ..

echo ""

# Frontend setup
echo "🎨 Setting up frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "   Installing dependencies..."
    npm install
fi
echo "✅ Frontend ready"
cd ..

echo ""
echo "=================================="
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Start the backend:  cd backend && npm run start:dev"
echo "2. Start the frontend: cd frontend && npm run dev"
echo ""
echo "URLs:"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:3001"
if [ "$SKIP_DOCKER" = false ]; then
    echo "  PostgreSQL: localhost:5432"
    echo "  Redis: localhost:6379"
fi
echo ""
