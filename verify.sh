#!/bin/bash

echo "🔍 Verifying Electrolyte Project Structure..."
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check function
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        return 0
    else
        echo -e "${RED}✗${NC} $1 - MISSING"
        return 1
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
        return 0
    else
        echo -e "${RED}✗${NC} $1/ - MISSING"
        return 1
    fi
}

# Check essential files
echo "Essential Files:"
check_file "package.json"
check_file "vite.config.js"
check_file "tailwind.config.js"
check_file "index.html"
check_file ".env"
check_file "backend/server.js"

echo ""
echo "Source Files:"
check_file "src/main.jsx"
check_file "src/App.jsx"
check_file "src/index.css"

echo ""
echo "Directories:"
check_dir "src/components"
check_dir "src/pages"
check_dir "src/contexts"
check_dir "src/utils"
check_dir "backend"

echo ""
echo "Page Components:"
check_file "src/pages/Login.jsx"
check_file "src/pages/Dashboard.jsx"
check_file "src/pages/Components.jsx"
check_file "src/pages/PCBs.jsx"
check_file "src/pages/Production.jsx"
check_file "src/pages/Procurement.jsx"
check_file "src/pages/Analytics.jsx"
check_file "src/pages/Consumption.jsx"

echo ""
echo "Other Components:"
check_file "src/components/Sidebar.jsx"
check_file "src/contexts/AuthContext.jsx"
check_file "src/utils/api.js"

echo ""
echo "📊 Summary:"
echo "If all files show ✓, you're ready to run:"
echo "  npm install"
echo "  npm run dev"
echo ""
echo "If any files show ✗, please re-download the project."
