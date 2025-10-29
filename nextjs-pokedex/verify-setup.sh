#!/bin/bash

# Next.js Pokédex Setup Verification Script
# This script checks if all required services and configurations are ready

echo "=========================================="
echo "Next.js Pokédex Setup Verification"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# Function to check command
check_command() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✓${NC} $1 is installed"
    else
        echo -e "${RED}✗${NC} $1 is NOT installed"
        ERRORS=$((ERRORS + 1))
    fi
}

# Function to check service
check_service() {
    if $1 &> /dev/null; then
        echo -e "${GREEN}✓${NC} $2 is running"
    else
        echo -e "${RED}✗${NC} $2 is NOT running"
        ERRORS=$((ERRORS + 1))
    fi
}

# Function to check file
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $2 exists"
    else
        echo -e "${YELLOW}!${NC} $2 is missing (might be optional)"
        WARNINGS=$((WARNINGS + 1))
    fi
}

# Check Node.js version
echo "Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    MAJOR_VERSION=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
    if [ $MAJOR_VERSION -ge 18 ]; then
        echo -e "${GREEN}✓${NC} Node.js $NODE_VERSION (>= 18 required)"
    else
        echo -e "${RED}✗${NC} Node.js $NODE_VERSION (>= 18 required)"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${RED}✗${NC} Node.js is NOT installed"
    ERRORS=$((ERRORS + 1))
fi

echo ""
echo "Checking package managers..."
check_command npm
check_command npx

echo ""
echo "Checking databases..."
check_command psql
check_command redis-cli

echo ""
echo "Checking services..."
check_service "pg_isready" "PostgreSQL"
check_service "redis-cli ping" "Redis"

echo ""
echo "Checking PostgreSQL database..."
if psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw pokedex; then
    echo -e "${GREEN}✓${NC} Database 'pokedex' exists"

    # Check if database has tables
    TABLE_COUNT=$(psql -d pokedex -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | xargs)
    if [ "$TABLE_COUNT" -gt 0 ]; then
        echo -e "${GREEN}✓${NC} Database has $TABLE_COUNT tables"
    else
        echo -e "${YELLOW}!${NC} Database 'pokedex' is empty (run pokedex_schema.sql)"
        WARNINGS=$((WARNINGS + 1))
    fi
else
    echo -e "${RED}✗${NC} Database 'pokedex' does NOT exist"
    ERRORS=$((ERRORS + 1))
fi

echo ""
echo "Checking project files..."
check_file "package.json" "package.json"
check_file "tsconfig.json" "tsconfig.json"
check_file "next.config.ts" "next.config.ts"
check_file "tailwind.config.ts" "tailwind.config.ts"
check_file ".env.local" ".env.local"
check_file "prisma/schema.prisma" "Prisma schema"

echo ""
echo "Checking if node_modules exists..."
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} node_modules exists"
else
    echo -e "${YELLOW}!${NC} node_modules does NOT exist (run: npm install)"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""
echo "Checking Prisma Client..."
if [ -d "node_modules/@prisma/client" ] || [ -d "node_modules/.prisma/client" ]; then
    echo -e "${GREEN}✓${NC} Prisma Client is generated"
else
    echo -e "${YELLOW}!${NC} Prisma Client is NOT generated (run: npm run prisma:generate)"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""
echo "Checking environment variables..."
if [ -f ".env.local" ]; then
    if grep -q "DATABASE_URL" .env.local; then
        echo -e "${GREEN}✓${NC} DATABASE_URL is set"
    else
        echo -e "${RED}✗${NC} DATABASE_URL is NOT set in .env.local"
        ERRORS=$((ERRORS + 1))
    fi

    if grep -q "REDIS_URL" .env.local; then
        echo -e "${GREEN}✓${NC} REDIS_URL is set"
    else
        echo -e "${RED}✗${NC} REDIS_URL is NOT set in .env.local"
        ERRORS=$((ERRORS + 1))
    fi

    if grep -q "JWT_SECRET" .env.local; then
        echo -e "${GREEN}✓${NC} JWT_SECRET is set"
    else
        echo -e "${RED}✗${NC} JWT_SECRET is NOT set in .env.local"
        ERRORS=$((ERRORS + 1))
    fi
fi

echo ""
echo "Checking API routes..."
check_file "app/api/pokemon/route.ts" "Pokemon list route"
check_file "app/api/pokemon/[id]/route.ts" "Pokemon detail route"
check_file "app/api/pokemon/search/route.ts" "Pokemon search route"
check_file "app/api/types/route.ts" "Types route"
check_file "app/api/auth/register/route.ts" "Auth register route"
check_file "app/api/auth/login/route.ts" "Auth login route"

echo ""
echo "Checking frontend files..."
check_file "app/layout.tsx" "Root layout"
check_file "app/page.tsx" "Home page"
check_file "app/providers.tsx" "React Query providers"
check_file "app/globals.css" "Global CSS"

echo ""
echo "Checking library files..."
check_file "lib/prisma.ts" "Prisma client"
check_file "lib/redis.ts" "Redis client"
check_file "lib/auth.ts" "Auth utilities"
check_file "lib/api-response.ts" "API response helpers"

echo ""
echo "=========================================="
echo "Summary"
echo "=========================================="

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}All checks passed! You're ready to start development.${NC}"
    echo ""
    echo "Next steps:"
    echo "1. npm run dev           # Start development server"
    echo "2. Open http://localhost:3000"
    echo ""
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}Setup is mostly complete with $WARNINGS warnings.${NC}"
    echo ""
    echo "Recommended actions:"
    if [ ! -d "node_modules" ]; then
        echo "- Run: npm install"
    fi
    if [ ! -d "node_modules/@prisma/client" ]; then
        echo "- Run: npm run prisma:generate"
    fi
    echo ""
    exit 0
else
    echo -e "${RED}Setup is incomplete. Found $ERRORS errors and $WARNINGS warnings.${NC}"
    echo ""
    echo "Required actions:"

    if ! command -v node &> /dev/null; then
        echo "- Install Node.js 18+ from https://nodejs.org/"
    fi

    if ! command -v psql &> /dev/null; then
        echo "- Install PostgreSQL from https://www.postgresql.org/"
    fi

    if ! command -v redis-cli &> /dev/null; then
        echo "- Install Redis from https://redis.io/"
    fi

    if ! pg_isready &> /dev/null; then
        echo "- Start PostgreSQL service"
    fi

    if ! redis-cli ping &> /dev/null; then
        echo "- Start Redis service (run: redis-server)"
    fi

    if ! psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw pokedex; then
        echo "- Create database: createdb pokedex"
        echo "- Run schema: psql -d pokedex -f ../pokedex_schema.sql"
    fi

    if [ ! -f ".env.local" ]; then
        echo "- Create .env.local file (see README.md)"
    fi

    echo ""
    echo "See README.md for detailed setup instructions."
    echo ""
    exit 1
fi
