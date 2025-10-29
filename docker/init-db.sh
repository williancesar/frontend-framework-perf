#!/bin/bash
# =====================================================
# PostgreSQL Database Initialization Script
# Runs on first container startup via docker-entrypoint-initdb.d
# =====================================================

set -e

echo "🚀 Starting Pokedex database initialization..."

# Check if database exists
if psql -U "$POSTGRES_USER" -lqt | cut -d \| -f 1 | grep -qw "$POSTGRES_DB"; then
    echo "✅ Database '$POSTGRES_DB' already exists"
else
    echo "📦 Creating database '$POSTGRES_DB'..."
    psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
        CREATE DATABASE $POSTGRES_DB;
        GRANT ALL PRIVILEGES ON DATABASE $POSTGRES_DB TO $POSTGRES_USER;
EOSQL
fi

echo "🔧 Applying schema and extensions..."

# Apply schema (this is handled by docker-entrypoint-initdb.d/*.sql files)
# The order is:
# 1. 01-schema.sql (pokedex_schema.sql)
# 2. 02-seed-data.sql (if exists)

echo "✅ Database initialization complete!"
echo "📊 Connection details:"
echo "   Host: $POSTGRES_HOST (or 'postgres' from Docker network)"
echo "   Port: 5432"
echo "   Database: $POSTGRES_DB"
echo "   User: $POSTGRES_USER"
echo ""
echo "🔌 Connection string:"
echo "   postgresql://$POSTGRES_USER:****@localhost:5432/$POSTGRES_DB"
