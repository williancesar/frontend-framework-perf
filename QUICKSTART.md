# Pokédex Quick Start Guide

Fast setup guide for the Pokédex infrastructure.

## Setup (First Time)

```bash
# 1. Environment
cp .env.example .env

# 2. Start services
docker-compose up -d

# 3. Seed database
cd scripts && npm install && npm run seed

# 4. Verify
./scripts/verify-setup.sh
```

Or use Make:
```bash
make setup
```

## Daily Usage

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Logs
docker-compose logs -f

# Status
docker-compose ps
```

## Database Access

```bash
# PostgreSQL CLI
docker-compose exec postgres psql -U pokedex_user -d pokedex

# Quick query
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "SELECT COUNT(*) FROM pokemon;"

# Redis CLI
docker-compose exec redis redis-cli
```

## Connection Strings

**PostgreSQL:**
```
postgresql://pokedex_user:pokedex_pass@localhost:5432/pokedex
```

**Redis:**
```
redis://localhost:6379
```

## Admin Tools

```bash
# Start with admin tools
docker-compose --profile admin up -d

# Access pgAdmin: http://localhost:5050
# Access Redis Commander: http://localhost:8081
```

## Common Operations

```bash
# Backup database
docker-compose exec postgres pg_dump -U pokedex_user -Fc pokedex > backup.dump

# Restore database
docker-compose exec -T postgres pg_restore -U pokedex_user -d pokedex < backup.dump

# Clear cache
docker-compose exec redis redis-cli FLUSHALL

# Restart services
docker-compose restart

# View service health
docker-compose ps
```

## Makefile Commands

```bash
make help          # Show all commands
make up            # Start services
make down          # Stop services
make seed          # Seed database
make logs          # View logs
make shell-db      # PostgreSQL shell
make shell-redis   # Redis shell
make backup        # Create backup
make clean         # Remove all data (WARNING)
```

## Troubleshooting

**Services won't start:**
```bash
docker-compose down -v
docker-compose up -d
```

**Port conflicts:**
```bash
# Edit docker-compose.yml ports section
# Change "5432:5432" to "5433:5432"
```

**Check health:**
```bash
./scripts/verify-setup.sh
```

## Ports

| Service | Port |
|---------|------|
| PostgreSQL | 5432 |
| Redis | 6379 |
| pgAdmin | 5050 |
| Redis Commander | 8081 |
| Next.js (planned) | 3000 |
| NestJS (planned) | 4000 |
| SvelteKit (planned) | 5000 |

## Next Steps

1. Review [INFRASTRUCTURE.md](./INFRASTRUCTURE.md) for detailed documentation
2. Explore database schema in [pokedex_schema.sql](./pokedex_schema.sql)
3. Build your frontend application
4. Connect using the connection strings above

## Resources

- Full docs: [INFRASTRUCTURE.md](./INFRASTRUCTURE.md)
- Database schema: [pokedex_schema.sql](./pokedex_schema.sql)
- Sample queries: [pokedex_queries.sql](./pokedex_queries.sql)
