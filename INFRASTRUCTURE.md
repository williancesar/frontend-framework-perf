# Pokédex Infrastructure Documentation

Production-ready Docker infrastructure for the Gen 1 Pokédex application with PostgreSQL 16, Redis 7, and automated setup.

## Quick Start

### 1. Initial Setup

```bash
# Copy environment template
cp .env.example .env

# Start core services (PostgreSQL + Redis)
docker-compose up -d

# Verify services are healthy
docker-compose ps

# Seed database with 151 Gen 1 Pokémon
cd scripts && npm install && npm run seed
```

### 2. Start with Admin Tools

```bash
# Start all services including pgAdmin and Redis Commander
docker-compose --profile admin up -d
```

### 3. Development Mode

```bash
# Use development overrides (verbose logging, auto-reload)
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d
```

## Service Architecture

### Core Services

| Service | Port | Purpose | Health Check |
|---------|------|---------|--------------|
| PostgreSQL 16 | 5432 | Primary database | `pg_isready` |
| Redis 7 | 6379 | Caching layer | `redis-cli ping` |

### Admin Tools (Optional)

| Service | Port | Purpose | Profile |
|---------|------|---------|---------|
| pgAdmin 4 | 5050 | Database management UI | `admin` |
| Redis Commander | 8081 | Redis management UI | `admin` |

### Application Ports (Reserved)

| Framework | Port | Purpose |
|-----------|------|---------|
| Next.js | 3000 | React frontend |
| NestJS | 4000 | Backend API |
| SvelteKit | 5000 | Svelte frontend |

## Connection Strings

### PostgreSQL

**From Host Machine:**
```
postgresql://pokedex_user:pokedex_pass@localhost:5432/pokedex
```

**From Docker Network:**
```
postgresql://pokedex_user:pokedex_pass@postgres:5432/pokedex
```

**Node.js (pg):**
```javascript
const { Client } = require('pg');

const client = new Client({
  host: 'localhost',  // or 'postgres' from Docker
  port: 5432,
  database: 'pokedex',
  user: 'pokedex_user',
  password: 'pokedex_pass',
});
```

**Prisma:**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Redis

**From Host Machine:**
```
redis://localhost:6379
```

**From Docker Network:**
```
redis://redis:6379
```

**Node.js (ioredis):**
```javascript
const Redis = require('ioredis');

const redis = new Redis({
  host: 'localhost',  // or 'redis' from Docker
  port: 6379,
  retryStrategy: (times) => Math.min(times * 50, 2000),
});
```

## Database Management

### Access PostgreSQL CLI

```bash
# Connect to psql
docker-compose exec postgres psql -U pokedex_user -d pokedex

# Run SQL file
docker-compose exec -T postgres psql -U pokedex_user -d pokedex < your-script.sql

# Backup database
docker-compose exec postgres pg_dump -U pokedex_user -Fc pokedex > backup.dump

# Restore database
docker-compose exec -T postgres pg_restore -U pokedex_user -d pokedex < backup.dump
```

### Access pgAdmin (Port 5050)

1. Start with admin profile: `docker-compose --profile admin up -d`
2. Navigate to http://localhost:5050
3. Login: `admin@pokedex.local` / `admin`
4. Add server:
   - Name: `Pokedex Local`
   - Host: `postgres`
   - Port: `5432`
   - Database: `pokedex`
   - Username: `pokedex_user`
   - Password: `pokedex_pass`

### Common SQL Operations

```sql
-- View all Pokémon
SELECT * FROM pokemon_complete ORDER BY id LIMIT 10;

-- Search by name
SELECT * FROM search_pokemon_by_name('pikachu');

-- Filter by type
SELECT * FROM filter_pokemon_by_type('Electric');

-- Get top stat totals
SELECT name, stat_total FROM pokemon_complete ORDER BY stat_total DESC LIMIT 10;

-- Refresh materialized view
REFRESH MATERIALIZED VIEW CONCURRENTLY pokemon_complete;
```

## Redis Management

### Access Redis CLI

```bash
# Connect to redis-cli
docker-compose exec redis redis-cli

# Test connection
docker-compose exec redis redis-cli ping

# View all keys
docker-compose exec redis redis-cli KEYS '*'

# Flush all cache
docker-compose exec redis redis-cli FLUSHALL
```

### Access Redis Commander (Port 8081)

1. Start with admin profile: `docker-compose --profile admin up -d`
2. Navigate to http://localhost:8081
3. Browse keys, view memory usage, execute commands

### Cache Strategy

**Key Patterns:**
```
pokemon:{id}                    # Single Pokémon details
pokemon:list:{page}:{limit}     # Paginated lists
pokemon:type:{type}             # Filtered by type
pokemon:search:{term}           # Search results
user:{id}:favorites             # User favorites
```

**TTL Recommendations:**
```javascript
const CACHE_TTL = {
  POKEMON_DETAIL: 3600,      // 1 hour (rarely changes)
  POKEMON_LIST: 1800,        // 30 minutes
  SEARCH_RESULTS: 900,       // 15 minutes
  USER_FAVORITES: 300,       // 5 minutes
};
```

## Data Seeding

### Seed Gen 1 Pokémon from PokéAPI

```bash
# Install dependencies
cd scripts
npm install

# Seed all 151 Gen 1 Pokémon
npm run seed

# Alternative: using docker
docker-compose exec postgres node /scripts/seed-pokemon.js
```

**What gets seeded:**
- 151 Gen 1 Pokémon (Bulbasaur to Mew)
- Types (Fire, Water, Grass, etc.)
- Abilities with descriptions
- Base stats
- Sprites and artwork URLs
- Pokédex descriptions

**Seeding time:** ~5-10 minutes (rate-limited to avoid API throttling)

## Performance Tuning

### PostgreSQL Configuration

Key optimizations (see `docker/postgres.conf`):
- **Shared buffers:** 256MB (25% of RAM)
- **Effective cache size:** 1GB (50-75% of RAM)
- **Work mem:** 4MB per operation
- **Random page cost:** 1.1 (SSD-optimized)
- **Max connections:** 200
- **Parallel workers:** 4 workers, 2 per query

### Redis Configuration

Key optimizations (see `docker/redis.conf`):
- **Max memory:** 4GB
- **Eviction policy:** allkeys-lru (cache everything, evict least recently used)
- **Persistence:** AOF + RDB snapshots
- **Lazy freeing:** Async memory reclamation

### Monitoring

```bash
# PostgreSQL active queries
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "
  SELECT pid, now() - query_start as duration, state, query
  FROM pg_stat_activity
  WHERE state != 'idle'
  ORDER BY duration DESC;
"

# PostgreSQL database size
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "
  SELECT pg_size_pretty(pg_database_size('pokedex'));
"

# Redis memory usage
docker-compose exec redis redis-cli INFO memory

# Redis statistics
docker-compose exec redis redis-cli INFO stats
```

## Troubleshooting

### PostgreSQL Issues

**Problem:** Database won't start
```bash
# Check logs
docker-compose logs postgres

# Check disk space
df -h

# Remove corrupt volume (WARNING: deletes data)
docker-compose down -v
docker-compose up -d
```

**Problem:** Connection refused
```bash
# Verify service is running
docker-compose ps postgres

# Check health status
docker inspect pokedex-postgres | grep -A 5 Health

# Test connection
docker-compose exec postgres pg_isready -U pokedex_user
```

**Problem:** Slow queries
```sql
-- Find slow queries
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Analyze table statistics
ANALYZE pokemon;
VACUUM ANALYZE;
```

### Redis Issues

**Problem:** Cache misses
```bash
# Check hit/miss ratio
docker-compose exec redis redis-cli INFO stats | grep keyspace

# Monitor commands in real-time
docker-compose exec redis redis-cli MONITOR
```

**Problem:** Memory exhaustion
```bash
# Check memory usage
docker-compose exec redis redis-cli INFO memory

# Clear specific pattern
docker-compose exec redis redis-cli --scan --pattern 'pokemon:*' | xargs docker-compose exec redis redis-cli DEL

# Flush all (WARNING: clears all cache)
docker-compose exec redis redis-cli FLUSHALL
```

### Network Issues

**Problem:** Services can't communicate
```bash
# Verify network exists
docker network ls | grep pokedex

# Inspect network
docker network inspect pokedex-network

# Restart networking
docker-compose down && docker-compose up -d
```

### General Issues

**Problem:** Port already in use
```bash
# Find process using port 5432
lsof -i :5432

# Change port in docker-compose.yml
# PostgreSQL: "5433:5432"
# Redis: "6380:6379"
```

**Problem:** Permission denied
```bash
# Fix volume permissions
sudo chown -R $USER:$USER ./data

# Or reset volumes
docker-compose down -v
docker-compose up -d
```

## Backup & Restore

### Automated Backups

```bash
# Create backup (stored in ./backups)
docker-compose -f docker-compose.dev.yml run --rm db-backup

# List backups
ls -lh backups/

# Restore from backup
docker-compose exec -T postgres pg_restore -U pokedex_user -d pokedex -c < backups/pokedex-20241027-120000.dump
```

### Manual Backup

```bash
# Full database backup (custom format)
docker-compose exec postgres pg_dump -U pokedex_user -Fc pokedex > backups/manual-backup.dump

# SQL format backup
docker-compose exec postgres pg_dump -U pokedex_user pokedex > backups/manual-backup.sql

# Compressed SQL backup
docker-compose exec postgres pg_dump -U pokedex_user pokedex | gzip > backups/manual-backup.sql.gz
```

### Production Backup Strategy

1. **Daily full backups** (retention: 7 days)
2. **Continuous WAL archiving** for point-in-time recovery
3. **Weekly backups to remote storage** (S3, Azure Blob, GCS)
4. **Monthly backups** (retention: 12 months)

## Security Hardening

### Production Checklist

- [ ] Change default passwords in `.env`
- [ ] Use strong JWT secret (32+ random characters)
- [ ] Enable SSL/TLS for PostgreSQL
- [ ] Enable Redis AUTH password
- [ ] Restrict network access to services
- [ ] Enable Row Level Security (RLS) policies
- [ ] Regular security updates (`docker-compose pull`)
- [ ] Implement rate limiting
- [ ] Enable audit logging
- [ ] Backup encryption

### Environment Variables

```bash
# Generate secure secrets
openssl rand -base64 32  # JWT_SECRET
openssl rand -base64 32  # SESSION_SECRET

# Update .env
JWT_SECRET=<generated-secret>
SESSION_SECRET=<generated-secret>
POSTGRES_PASSWORD=<strong-password>
REDIS_PASSWORD=<strong-password>
```

## Scaling Strategies

### Read Replicas (PostgreSQL)

```yaml
# Add to docker-compose.yml
postgres-replica:
  image: postgres:16-alpine
  environment:
    POSTGRES_PRIMARY_HOST: postgres
    POSTGRES_REPLICATION_MODE: slave
```

### Redis Cluster

```yaml
# Add to docker-compose.yml for high availability
redis-sentinel:
  image: redis:7-alpine
  command: redis-sentinel /usr/local/etc/redis/sentinel.conf
```

### Load Balancing

- Use HAProxy or Nginx for PostgreSQL read routing
- Use Redis Sentinel for automatic failover
- Implement connection pooling (PgBouncer)

## Maintenance

### Routine Tasks

```bash
# Weekly: Analyze database statistics
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "ANALYZE;"

# Monthly: Vacuum database
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "VACUUM ANALYZE;"

# Quarterly: Reindex
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "REINDEX DATABASE pokedex;"

# Refresh materialized views (as needed)
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "REFRESH MATERIALIZED VIEW CONCURRENTLY pokemon_complete;"
```

### Log Management

```bash
# View logs
docker-compose logs -f postgres redis

# Last 100 lines
docker-compose logs --tail=100 postgres

# Save logs to file
docker-compose logs postgres > postgres.log
```

## Migration to Production

### Deployment Options

1. **Docker Swarm:** Built-in orchestration
2. **Kubernetes:** Use StatefulSets for databases
3. **Managed Services:** RDS/Aurora, Azure Database, Cloud SQL
4. **Hybrid:** Managed databases + containerized apps

### Production Considerations

- **High Availability:** Multi-AZ deployments
- **Disaster Recovery:** Cross-region replication
- **Monitoring:** Prometheus, Grafana, DataDog
- **Alerting:** PagerDuty, Opsgenie integration
- **Secrets Management:** Vault, AWS Secrets Manager
- **Compliance:** GDPR, HIPAA, SOC2 requirements

## Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/16/)
- [Redis Documentation](https://redis.io/documentation)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PokeAPI Documentation](https://pokeapi.co/docs/v2)

## Support

For issues or questions:
1. Check logs: `docker-compose logs <service>`
2. Verify configuration: `docker-compose config`
3. Review this documentation
4. Check database schema: `pokedex_schema.sql`
