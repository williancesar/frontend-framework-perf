#!/bin/bash

# Quick Start Script for Performance Testing
# This script helps set up and run the performance testing suite

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Performance Testing Quick Start${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if port is in use
check_port() {
    lsof -i :$1 >/dev/null 2>&1
}

# Step 1: Check prerequisites
echo -e "${YELLOW}Step 1: Checking prerequisites...${NC}"

if ! command_exists node; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}Error: Node.js 18+ is required (current: v$NODE_VERSION)${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v)${NC}"

if ! command_exists npm; then
    echo -e "${RED}Error: npm is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm -v)${NC}"

if ! command_exists k6; then
    echo -e "${YELLOW}⚠ k6 is not installed (required for load testing)${NC}"
    echo "Install k6: https://k6.io/docs/getting-started/installation/"
    echo -e "You can continue, but load tests will be skipped.\n"
else
    echo -e "${GREEN}✓ k6 $(k6 version --quiet)${NC}"
fi

# Step 2: Install dependencies
echo -e "\n${YELLOW}Step 2: Installing dependencies...${NC}"

if [ ! -d "node_modules" ]; then
    npm install
    echo -e "${GREEN}✓ Dependencies installed${NC}"
else
    echo -e "${GREEN}✓ Dependencies already installed${NC}"
fi

# Install Playwright browsers
if ! npx playwright --version >/dev/null 2>&1; then
    echo -e "${YELLOW}Installing Playwright browsers...${NC}"
    npx playwright install chromium
fi
echo -e "${GREEN}✓ Playwright browsers ready${NC}"

# Step 3: Check if applications are running
echo -e "\n${YELLOW}Step 3: Checking if applications are running...${NC}"

APPS_RUNNING=true

if ! check_port 3000; then
    echo -e "${RED}✗ Next.js is not running on port 3000${NC}"
    APPS_RUNNING=false
else
    echo -e "${GREEN}✓ Next.js is running on port 3000${NC}"
fi

if ! check_port 4200; then
    echo -e "${RED}✗ Angular is not running on port 4200${NC}"
    APPS_RUNNING=false
else
    echo -e "${GREEN}✓ Angular is running on port 4200${NC}"
fi

if ! check_port 4000; then
    echo -e "${RED}✗ NestJS backend is not running on port 4000${NC}"
    APPS_RUNNING=false
else
    echo -e "${GREEN}✓ NestJS backend is running on port 4000${NC}"
fi

if ! check_port 5000; then
    echo -e "${RED}✗ SvelteKit is not running on port 5000${NC}"
    APPS_RUNNING=false
else
    echo -e "${GREEN}✓ SvelteKit is running on port 5000${NC}"
fi

if [ "$APPS_RUNNING" = false ]; then
    echo -e "\n${YELLOW}Applications need to be started before running tests.${NC}"
    echo -e "${YELLOW}Start them in separate terminals:${NC}\n"
    echo -e "${BLUE}Terminal 1:${NC} cd ../nextjs-pokedex && npm run dev"
    echo -e "${BLUE}Terminal 2:${NC} cd ../angular-pokedex/frontend && npm start"
    echo -e "${BLUE}Terminal 3:${NC} cd ../angular-pokedex/backend && npm run start:dev"
    echo -e "${BLUE}Terminal 4:${NC} cd ../sveltekit-pokedex && npm run dev\n"

    read -p "Press Enter once all applications are running, or Ctrl+C to exit..."

    # Check again
    if ! check_port 3000 || ! check_port 4200 || ! check_port 4000 || ! check_port 5000; then
        echo -e "${RED}Error: Not all applications are running${NC}"
        exit 1
    fi
fi

# Step 4: Choose what to run
echo -e "\n${YELLOW}Step 4: What would you like to test?${NC}"
echo "1) Quick smoke test (5 minutes)"
echo "2) Full test suite (30-45 minutes)"
echo "3) Lighthouse only (10 minutes)"
echo "4) Bundle analysis only (5 minutes)"
echo "5) Load testing only (15 minutes)"
echo "6) Runtime tests only (10 minutes)"
echo "7) Custom selection"
echo "8) Exit"

read -p "Enter your choice (1-8): " choice

case $choice in
    1)
        echo -e "\n${BLUE}Running quick smoke test...${NC}\n"
        npm run lighthouse:all
        npm run bundle:analyze
        echo -e "\n${GREEN}✓ Smoke test completed!${NC}"
        echo -e "View results: npm run dashboard:serve\n"
        ;;
    2)
        echo -e "\n${BLUE}Running full test suite...${NC}\n"
        npm run test:all
        npm run report:generate
        echo -e "\n${GREEN}✓ Full test suite completed!${NC}"
        echo -e "View results: npm run dashboard:serve\n"
        ;;
    3)
        echo -e "\n${BLUE}Running Lighthouse tests...${NC}\n"
        npm run lighthouse:all
        echo -e "\n${GREEN}✓ Lighthouse tests completed!${NC}\n"
        ;;
    4)
        echo -e "\n${BLUE}Running bundle analysis...${NC}\n"
        npm run bundle:analyze
        echo -e "\n${GREEN}✓ Bundle analysis completed!${NC}\n"
        ;;
    5)
        if ! command_exists k6; then
            echo -e "${RED}Error: k6 is not installed${NC}"
            exit 1
        fi
        echo -e "\n${BLUE}Running load tests...${NC}\n"
        cd load-tests
        bash run-tests.sh
        cd ..
        echo -e "\n${GREEN}✓ Load tests completed!${NC}\n"
        ;;
    6)
        echo -e "\n${BLUE}Running runtime tests...${NC}\n"
        npm run runtime:test
        echo -e "\n${GREEN}✓ Runtime tests completed!${NC}\n"
        ;;
    7)
        echo -e "\n${YELLOW}Select tests to run (space-separated numbers):${NC}"
        echo "1) Lighthouse"
        echo "2) Bundle Analysis"
        echo "3) Load Testing"
        echo "4) Runtime Tests"
        echo "5) DX Benchmarks"
        read -p "Enter choices: " choices

        for test in $choices; do
            case $test in
                1) npm run lighthouse:all ;;
                2) npm run bundle:analyze ;;
                3) cd load-tests && bash run-tests.sh && cd .. ;;
                4) npm run runtime:test ;;
                5) npm run dx:benchmark ;;
                *) echo -e "${RED}Invalid choice: $test${NC}" ;;
            esac
        done

        npm run report:generate
        echo -e "\n${GREEN}✓ Selected tests completed!${NC}\n"
        ;;
    8)
        echo -e "${YELLOW}Exiting...${NC}"
        exit 0
        ;;
    *)
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac

# Step 5: View results
echo -e "${YELLOW}Would you like to view the results dashboard? (y/n)${NC}"
read -p "Choice: " view_dashboard

if [ "$view_dashboard" = "y" ] || [ "$view_dashboard" = "Y" ]; then
    echo -e "\n${BLUE}Starting dashboard server...${NC}"
    echo -e "Open ${GREEN}http://localhost:3000${NC} in your browser\n"
    echo -e "${YELLOW}Press Ctrl+C to stop the server${NC}\n"
    npm run dashboard:serve
fi

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Performance testing completed!${NC}"
echo -e "${GREEN}========================================${NC}\n"
echo -e "Results saved in: ${BLUE}reports/${NC}"
echo -e "Generate report: ${BLUE}npm run report:generate${NC}"
echo -e "View dashboard: ${BLUE}npm run dashboard:serve${NC}\n"