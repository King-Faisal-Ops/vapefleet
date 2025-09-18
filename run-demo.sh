#!/bin/bash

echo "🚀 VapeFleet Platform Demo Setup"
echo "================================"
echo ""

# Check prerequisites
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required but not installed. Aborting." >&2; exit 1; }
command -v pnpm >/dev/null 2>&1 || { echo "❌ pnpm is required but not installed. Install with: npm install -g pnpm" >&2; exit 1; }

echo "✅ Prerequisites checked"
echo ""

# Start Docker services
echo "🐳 Starting Docker services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Setup database
echo "🗄️ Setting up database..."
cd packages/database
npx prisma generate
npx prisma migrate deploy
npm run seed
cd ../..

# Start services
echo ""
echo "🎉 Starting all services..."
echo ""
echo "Services will be available at:"
echo "  📱 API:             http://localhost:4000"
echo "  📚 API Docs:        http://localhost:4000/api/docs"
echo "  🏪 Merchant Portal: http://localhost:3000"
echo "  🛠️  Admin Dashboard: http://localhost:3001"
echo "  📱 Consumer App:    http://localhost:8081 (Expo)"
echo "  🚚 Courier App:     http://localhost:8082 (Expo)"
echo ""
echo "Test Accounts:"
echo "  Admin:          admin@example.com / test123"
echo "  Consumer (21+): john@example.com / test123"
echo "  Courier:        driver@example.com / test123"
echo "  Merchant:       store@example.com / test123"
echo ""

# Start API
echo "Starting API server..."
cd services/api
pnpm dev &
API_PID=$!

# Start Merchant Web
echo "Starting Merchant Portal..."
cd ../../apps/merchant-web
pnpm dev &
MERCHANT_PID=$!

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down services..."
    kill $API_PID 2>/dev/null
    kill $MERCHANT_PID 2>/dev/null
    docker-compose down
    echo "✅ Cleanup complete"
}

trap cleanup EXIT

echo ""
echo "✨ Platform is running! Press Ctrl+C to stop all services."
echo ""

# Keep script running
wait