#!/bin/bash
# =====================================================
# Infrastructure Health Check & Verification Script
# Verifies PostgreSQL and Redis are properly configured
# =====================================================

set -e

echo "🔍 Pokédex Infrastructure Verification"
echo "======================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0

# Helper functions
check_pass() {
    echo -e "${GREEN}✅ PASS${NC}: $1"
    ((PASSED++))
}

check_fail() {
    echo -e "${RED}❌ FAIL${NC}: $1"
    ((FAILED++))
}

check_warn() {
    echo -e "${YELLOW}⚠️  WARN${NC}: $1"
}

# Check Docker Compose
echo "1. Docker Compose Services"
echo "-------------------------"

if docker-compose ps | grep -q "pokedex-postgres.*Up"; then
    check_pass "PostgreSQL container is running"
else
    check_fail "PostgreSQL container is not running"
fi

if docker-compose ps | grep -q "pokedex-redis.*Up"; then
    check_pass "Redis container is running"
else
    check_fail "Redis container is not running"
fi

echo ""

# Check PostgreSQL Health
echo "2. PostgreSQL Health Checks"
echo "-------------------------"

if docker-compose exec -T postgres pg_isready -U pokedex_user -d pokedex > /dev/null 2>&1; then
    check_pass "PostgreSQL is accepting connections"
else
    check_fail "PostgreSQL is not accepting connections"
fi

# Check database exists
if docker-compose exec -T postgres psql -U pokedex_user -lqt | cut -d \| -f 1 | grep -qw pokedex; then
    check_pass "Database 'pokedex' exists"
else
    check_fail "Database 'pokedex' does not exist"
fi

# Check extensions
EXTENSIONS=$(docker-compose exec -T postgres psql -U pokedex_user -d pokedex -t -c "SELECT COUNT(*) FROM pg_extension WHERE extname IN ('uuid-ossp', 'pg_trgm', 'citext');" 2>/dev/null | tr -d ' ')
if [ "$EXTENSIONS" = "3" ]; then
    check_pass "Required PostgreSQL extensions installed"
else
    check_fail "Missing PostgreSQL extensions (expected 3, got $EXTENSIONS)"
fi

# Check tables
TABLES=$(docker-compose exec -T postgres psql -U pokedex_user -d pokedex -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';" 2>/dev/null | tr -d ' ')
if [ "$TABLES" -ge "10" ]; then
    check_pass "Database schema loaded ($TABLES tables)"
else
    check_fail "Database schema incomplete (expected 10+ tables, got $TABLES)"
fi

# Check Pokémon count
POKEMON_COUNT=$(docker-compose exec -T postgres psql -U pokedex_user -d pokedex -t -c "SELECT COUNT(*) FROM pokemon;" 2>/dev/null | tr -d ' ')
if [ "$POKEMON_COUNT" -ge "1" ]; then
    check_pass "Pokémon data loaded ($POKEMON_COUNT Pokémon)"
    if [ "$POKEMON_COUNT" -eq "151" ]; then
        echo -e "  ${GREEN}🎉 All 151 Gen 1 Pokémon loaded!${NC}"
    else
        check_warn "Partial data: $POKEMON_COUNT/151 Pokémon (run 'make seed' to load all)"
    fi
else
    check_warn "No Pokémon data found (run 'make seed' to populate)"
fi

echo ""

# Check Redis Health
echo "3. Redis Health Checks"
echo "-------------------------"

if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
    check_pass "Redis is responding to PING"
else
    check_fail "Redis is not responding"
fi

# Check Redis memory
REDIS_MEMORY=$(docker-compose exec -T redis redis-cli INFO memory | grep used_memory_human | cut -d: -f2 | tr -d '\r')
if [ -n "$REDIS_MEMORY" ]; then
    check_pass "Redis memory usage: $REDIS_MEMORY"
else
    check_fail "Cannot read Redis memory stats"
fi

# Check Redis max memory policy
MAXMEMORY_POLICY=$(docker-compose exec -T redis redis-cli CONFIG GET maxmemory-policy | tail -n1 | tr -d '\r')
if [ "$MAXMEMORY_POLICY" = "allkeys-lru" ]; then
    check_pass "Redis eviction policy: allkeys-lru"
else
    check_warn "Redis eviction policy: $MAXMEMORY_POLICY (expected: allkeys-lru)"
fi

echo ""

# Check Network
echo "4. Network Configuration"
echo "-------------------------"

if docker network ls | grep -q "pokedex-network"; then
    check_pass "Docker network 'pokedex-network' exists"
else
    check_fail "Docker network 'pokedex-network' not found"
fi

echo ""

# Check Ports
echo "5. Port Availability"
echo "-------------------------"

check_port() {
    local port=$1
    local service=$2
    if nc -z localhost $port 2>/dev/null; then
        check_pass "$service port $port is accessible"
    else
        check_fail "$service port $port is not accessible"
    fi
}

if command -v nc > /dev/null 2>&1; then
    check_port 5432 "PostgreSQL"
    check_port 6379 "Redis"
else
    check_warn "netcat (nc) not installed - skipping port checks"
fi

echo ""

# Connection Strings
echo "6. Connection Information"
echo "-------------------------"
echo "📊 PostgreSQL:"
echo "   Host:     localhost"
echo "   Port:     5432"
echo "   Database: pokedex"
echo "   User:     pokedex_user"
echo "   URL:      postgresql://pokedex_user:****@localhost:5432/pokedex"
echo ""
echo "💾 Redis:"
echo "   Host:     localhost"
echo "   Port:     6379"
echo "   URL:      redis://localhost:6379"
echo ""

# Summary
echo "======================================="
echo "📊 Verification Summary"
echo "======================================="
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All checks passed! Infrastructure is ready.${NC}"
    exit 0
else
    echo -e "${RED}❌ Some checks failed. Please review the errors above.${NC}"
    echo ""
    echo "Common fixes:"
    echo "  - Services not running: docker-compose up -d"
    echo "  - No data: make seed"
    echo "  - Connection issues: docker-compose restart"
    exit 1
fi
