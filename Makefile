.PHONY: help up down restart logs shell-db shell-redis seed clean backup restore

# Default target
help:
	@echo "Pokédex Infrastructure Commands"
	@echo "================================"
	@echo ""
	@echo "Setup & Management:"
	@echo "  make up           - Start all services"
	@echo "  make up-admin     - Start with admin tools (pgAdmin + Redis Commander)"
	@echo "  make down         - Stop all services"
	@echo "  make restart      - Restart all services"
	@echo "  make clean        - Stop and remove all volumes (WARNING: deletes data)"
	@echo ""
	@echo "Database Operations:"
	@echo "  make seed         - Seed database with 151 Gen 1 Pokémon"
	@echo "  make shell-db     - Open PostgreSQL shell"
	@echo "  make backup       - Create database backup"
	@echo "  make restore FILE=<path> - Restore database from backup"
	@echo ""
	@echo "Cache Operations:"
	@echo "  make shell-redis  - Open Redis CLI"
	@echo "  make flush-cache  - Clear all Redis cache"
	@echo ""
	@echo "Monitoring:"
	@echo "  make logs         - View all service logs"
	@echo "  make logs-db      - View PostgreSQL logs"
	@echo "  make logs-redis   - View Redis logs"
	@echo "  make status       - Check service status"
	@echo "  make health       - Check service health"
	@echo ""
	@echo "Development:"
	@echo "  make dev          - Start in development mode"
	@echo "  make test-db      - Test database connection"
	@echo "  make test-redis   - Test Redis connection"

# Start services
up:
	docker-compose up -d
	@echo "✅ Services started. Run 'make status' to check health."

up-admin:
	docker-compose --profile admin up -d
	@echo "✅ Services started with admin tools."
	@echo "🌐 pgAdmin: http://localhost:5050"
	@echo "🌐 Redis Commander: http://localhost:8081"

# Start in development mode
dev:
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d
	@echo "✅ Development environment started."

# Stop services
down:
	docker-compose down
	@echo "✅ Services stopped."

# Restart services
restart:
	docker-compose restart
	@echo "✅ Services restarted."

# Clean everything (WARNING: deletes data)
clean:
	@echo "⚠️  WARNING: This will delete all data!"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker-compose down -v; \
		echo "✅ All volumes removed."; \
	else \
		echo "❌ Cancelled."; \
	fi

# View logs
logs:
	docker-compose logs -f

logs-db:
	docker-compose logs -f postgres

logs-redis:
	docker-compose logs -f redis

# Check status
status:
	docker-compose ps

health:
	@echo "PostgreSQL Health:"
	@docker inspect pokedex-postgres --format='{{.State.Health.Status}}' 2>/dev/null || echo "Not running"
	@echo ""
	@echo "Redis Health:"
	@docker inspect pokedex-redis --format='{{.State.Health.Status}}' 2>/dev/null || echo "Not running"

# Database shell
shell-db:
	docker-compose exec postgres psql -U pokedex_user -d pokedex

# Redis shell
shell-redis:
	docker-compose exec redis redis-cli

# Seed database
seed:
	@echo "📦 Installing dependencies..."
	@cd scripts && npm install --silent
	@echo "🌱 Seeding database with 151 Gen 1 Pokémon..."
	@cd scripts && npm run seed

# Backup database
backup:
	@mkdir -p backups
	@TIMESTAMP=$$(date +%Y%m%d-%H%M%S); \
	docker-compose exec -T postgres pg_dump -U pokedex_user -Fc pokedex > backups/pokedex-$$TIMESTAMP.dump
	@echo "✅ Backup created: backups/pokedex-$$TIMESTAMP.dump"

# Restore database
restore:
	@if [ -z "$(FILE)" ]; then \
		echo "❌ Error: Please specify backup file with FILE=<path>"; \
		echo "Example: make restore FILE=backups/pokedex-20241027-120000.dump"; \
		exit 1; \
	fi
	@if [ ! -f "$(FILE)" ]; then \
		echo "❌ Error: File not found: $(FILE)"; \
		exit 1; \
	fi
	@echo "🔄 Restoring database from $(FILE)..."
	@docker-compose exec -T postgres pg_restore -U pokedex_user -d pokedex -c < $(FILE)
	@echo "✅ Database restored successfully."

# Flush Redis cache
flush-cache:
	docker-compose exec redis redis-cli FLUSHALL
	@echo "✅ Redis cache cleared."

# Test connections
test-db:
	@echo "Testing PostgreSQL connection..."
	@docker-compose exec postgres pg_isready -U pokedex_user && echo "✅ PostgreSQL is ready" || echo "❌ PostgreSQL is not ready"

test-redis:
	@echo "Testing Redis connection..."
	@docker-compose exec redis redis-cli ping && echo "✅ Redis is ready" || echo "❌ Redis is not ready"

# Database maintenance
vacuum:
	@echo "🧹 Running VACUUM ANALYZE..."
	@docker-compose exec postgres psql -U pokedex_user -d pokedex -c "VACUUM ANALYZE;"
	@echo "✅ Database maintenance complete."

refresh-views:
	@echo "🔄 Refreshing materialized views..."
	@docker-compose exec postgres psql -U pokedex_user -d pokedex -c "REFRESH MATERIALIZED VIEW CONCURRENTLY pokemon_complete;"
	@echo "✅ Materialized views refreshed."

# Setup from scratch
setup: up
	@echo "⏳ Waiting for services to be healthy..."
	@sleep 10
	@make seed
	@echo ""
	@echo "✅ Setup complete!"
	@echo "🔌 Connection strings:"
	@echo "   PostgreSQL: postgresql://pokedex_user:pokedex_pass@localhost:5432/pokedex"
	@echo "   Redis: redis://localhost:6379"
