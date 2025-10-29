# Pokédex Application

Modern full-stack Pokédex application showcasing frontend framework performance comparison with production-ready infrastructure.

## Features

- **Complete Gen 1 Pokédex:** All 151 original Pokémon with detailed stats, types, and abilities
- **Advanced Search:** Fuzzy name search, type filtering, stat range queries
- **User System:** Authentication, favorites, custom collections
- **Production Infrastructure:** PostgreSQL 16 + Redis 7 with Docker
- **Framework Comparison:** Next.js, NestJS, SvelteKit implementations

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for seeding script)

### Setup

```bash
# 1. Clone and navigate
cd /home/willian/Repos/frontend-framework-perf

# 2. Copy environment file
cp .env.example .env

# 3. Start infrastructure
docker-compose up -d

# 4. Verify services
docker-compose ps

# 5. Seed database with 151 Pokémon
cd scripts
npm install
npm run seed

# 6. Access services
# - PostgreSQL: localhost:5432
# - Redis: localhost:6379
# - pgAdmin: localhost:5050 (with --profile admin)
```

### With Admin Tools

```bash
docker-compose --profile admin up -d
```

Access:
- **pgAdmin:** http://localhost:5050 (admin@pokedex.local / admin)
- **Redis Commander:** http://localhost:8081

## Project Structure

```
.
├── docker/
│   ├── init-db.sh          # Database initialization
│   ├── postgres.conf       # PostgreSQL tuning
│   └── redis.conf          # Redis cache config
├── scripts/
│   ├── seed-pokemon.js     # PokeAPI data seeder
│   └── package.json
├── docker-compose.yml      # Production config
├── docker-compose.dev.yml  # Development overrides
├── .env.example            # Environment template
├── pokedex_schema.sql      # Database schema
├── INFRASTRUCTURE.md       # Complete infrastructure docs
└── README.md
```

## Database Schema

**Core Tables:**
- `pokemon` - Main Pokémon data (151 entries)
- `types` - 18 Pokémon types with colors
- `abilities` - Pokémon abilities
- `stats` - Base statistics
- `pokemon_types` - Type assignments (junction)
- `pokemon_abilities` - Ability assignments (junction)

**User System:**
- `users` - User accounts with auth
- `user_favorites` - Favorite Pokémon
- `user_collections` - Custom collections
- `collection_items` - Collection contents

**Features:**
- Full-text search with trigrams
- Row Level Security (RLS)
- Materialized views for performance
- Automated triggers
- Helper functions

## API Endpoints (Planned)

### Pokémon
```
GET    /api/pokemon              # List all (paginated)
GET    /api/pokemon/:id          # Get by ID
GET    /api/pokemon/search       # Fuzzy search
GET    /api/pokemon/type/:type   # Filter by type
```

### Users
```
POST   /api/auth/register        # Create account
POST   /api/auth/login           # Authenticate
GET    /api/users/:id/favorites  # User favorites
POST   /api/favorites/:id        # Add favorite
DELETE /api/favorites/:id        # Remove favorite
```

## Connection Strings

### PostgreSQL
```javascript
// Host machine
postgresql://pokedex_user:pokedex_pass@localhost:5432/pokedex

// Docker network
postgresql://pokedex_user:pokedex_pass@postgres:5432/pokedex
```

### Redis
```javascript
// Host machine
redis://localhost:6379

// Docker network
redis://redis:6379
```

## Development

### PostgreSQL Access

```bash
# Connect to psql
docker-compose exec postgres psql -U pokedex_user -d pokedex

# Run queries
SELECT * FROM pokemon_complete ORDER BY id LIMIT 10;
```

### Redis Access

```bash
# Connect to redis-cli
docker-compose exec redis redis-cli

# Test cache
SET test:key "Hello Redis"
GET test:key
```

### Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f postgres
docker-compose logs -f redis
```

## Performance

### PostgreSQL Optimizations
- Shared buffers: 256MB
- Effective cache: 1GB
- Max connections: 200
- Parallel workers: 4
- SSD-optimized (random_page_cost: 1.1)

### Redis Optimizations
- Max memory: 4GB
- Eviction: allkeys-lru
- Persistence: AOF + RDB
- Lazy freeing enabled

## Maintenance

```bash
# Backup database
docker-compose exec postgres pg_dump -U pokedex_user -Fc pokedex > backup.dump

# Restore database
docker-compose exec -T postgres pg_restore -U pokedex_user -d pokedex < backup.dump

# Refresh materialized view
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "REFRESH MATERIALIZED VIEW CONCURRENTLY pokemon_complete;"

# Clear Redis cache
docker-compose exec redis redis-cli FLUSHALL
```

## Troubleshooting

### Services won't start
```bash
docker-compose down -v
docker-compose up -d
```

### Check service health
```bash
docker-compose ps
docker inspect pokedex-postgres | grep -A 5 Health
```

### Port conflicts
Edit `docker-compose.yml` to use different ports:
```yaml
ports:
  - "5433:5432"  # PostgreSQL
  - "6380:6379"  # Redis
```

## Documentation

- **[INFRASTRUCTURE.md](./INFRASTRUCTURE.md)** - Complete infrastructure guide
- **[pokedex_schema.sql](./pokedex_schema.sql)** - Database schema details
- **[pokedex_config.md](./pokedex_config.md)** - Configuration reference

## Tech Stack

### Infrastructure
- PostgreSQL 16 (Alpine)
- Redis 7 (Alpine)
- Docker Compose
- pgAdmin 4
- Redis Commander

### Database Features
- PostgreSQL extensions: uuid-ossp, pg_trgm, citext
- Materialized views
- Row Level Security
- Full-text search
- JSONB support

### Planned Frameworks
- Next.js 14 (React)
- NestJS (Backend API)
- SvelteKit (Svelte)

## License

MIT

## Resources

- [PostgreSQL Docs](https://www.postgresql.org/docs/16/)
- [Redis Docs](https://redis.io/documentation)
- [PokéAPI](https://pokeapi.co/)
- [Docker Compose](https://docs.docker.com/compose/)
