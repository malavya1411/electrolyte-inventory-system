#!/bin/bash

echo "🚀 Starting Electrolyte Inventory Management System..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

echo "✅ Starting servers..."
echo "   Backend:  http://localhost:5000"
echo "   Frontend: http://localhost:3000"
echo ""
echo "🔐 Login credentials:"
echo "   Email:    admin@electrolyte.com"
echo "   Password: admin123"
echo ""

npm run dev
