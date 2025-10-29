#!/bin/bash

# k6 Load Testing Runner Script
# This script runs load tests for all frameworks with different scenarios

FRAMEWORKS=("nextjs" "angular" "sveltekit")
SCENARIOS=("smoke" "load" "stress")

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🚀 Starting k6 Load Testing Suite"
echo "=================================="

# Create reports directory
mkdir -p reports/k6

# Function to run a single test
run_test() {
    local framework=$1
    local scenario=$2

    echo -e "${YELLOW}Testing ${framework} - ${scenario} scenario${NC}"

    k6 run -e FRAMEWORK=${framework} -e SCENARIO=${scenario} main.js

    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ ${framework} - ${scenario} completed${NC}"
    else
        echo -e "${RED}❌ ${framework} - ${scenario} failed${NC}"
    fi

    echo ""
}

# Check if specific framework and scenario are provided
if [ $# -eq 2 ]; then
    run_test $1 $2
elif [ $# -eq 1 ]; then
    # Run all scenarios for specific framework
    for scenario in "${SCENARIOS[@]}"; do
        run_test $1 $scenario
    done
else
    # Run all tests
    for framework in "${FRAMEWORKS[@]}"; do
        for scenario in "${SCENARIOS[@]}"; do
            run_test $framework $scenario
            sleep 5 # Brief pause between tests
        done
    done
fi

echo "=================================="
echo "📊 Load testing complete!"
echo "Results saved to reports/k6/"