# Pokédex Database Configuration Guide

## Connection Pool Settings

### Recommended Pool Configuration

```javascript
// Node.js with pg-pool
const poolConfig = {
  // Connection settings
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,

  // Pool settings for 151 Pokémon app
  min: 2,                      // Minimum connections in pool
  max: 20,                     // Maximum connections in pool
  idleTimeoutMillis: 30000,    // Close idle connections after 30s
  connectionTimeoutMillis: 2000, // Fail connection after 2s

  // Performance settings
  statement_timeout: 5000,      // Cancel queries after 5s
  query_timeout: 10000,         // Overall query timeout

  // Application name for monitoring
  application_name: 'pokedex_app'
};
```

### Alternative: PgBouncer Configuration

```ini
# pgbouncer.ini
[databases]
pokedex = host=localhost port=5432 dbname=pokedex

[pgbouncer]
pool_mode = transaction        # Transaction pooling for web apps
max_client_conn = 1000         # Max client connections
default_pool_size = 25         # Connections per user/database pair
min_pool_size = 5              # Minimum pool size
reserve_pool_size = 5          # Additional connections for superusers
max_db_connections = 100       # Total connections to PostgreSQL
max_user_connections = 100     # Per-user connection limit

# Timeouts
server_idle_timeout = 600      # Disconnect server connections after 10 min idle
server_lifetime = 3600         # Reconnect after 1 hour
query_wait_timeout = 120       # Cancel queries waiting for connection

# Logging
log_connections = 1
log_disconnections = 1
log_pooler_errors = 1
stats_period = 60
```

## Caching Strategy

### 1. Multi-Layer Cache Architecture

```
┌─────────────────────────────────────────────────┐
│                  CDN Layer                       │
│         (CloudFlare/Fastly - 1 hour)            │
└─────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────┐
│              Application Cache                   │
│         (Node.js Memory - 5 minutes)            │
└─────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────┐
│                Redis Cache                       │
│           (Distributed - 30 minutes)            │
└─────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────┐
│            Materialized Views                    │
│          (PostgreSQL - 24 hours)                │
└─────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────┐
│              Database Tables                     │
│                (PostgreSQL)                      │
└─────────────────────────────────────────────────┘
```

### 2. Redis Cache Implementation

```javascript
// Redis cache configuration
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD,
  db: 0,

  // Retry strategy
  retry_strategy: (options) => {
    if (options.attempt > 10) {
      return undefined; // Stop retrying
    }
    return Math.min(options.attempt * 100, 3000);
  }
});

// Cache keys pattern
const cacheKeys = {
  // Individual Pokémon (TTL: 1 hour)
  pokemon: (id) => `pokemon:${id}`,

  // Pokémon list pages (TTL: 30 minutes)
  pokemonList: (page, limit) => `pokemon:list:${page}:${limit}`,

  // Type filters (TTL: 1 hour)
  pokemonByType: (type) => `pokemon:type:${type}`,

  // Search results (TTL: 15 minutes)
  search: (query) => `pokemon:search:${query.toLowerCase()}`,

  // User favorites (TTL: 5 minutes)
  userFavorites: (userId) => `user:${userId}:favorites`,

  // Stats aggregations (TTL: 24 hours)
  statsAggregation: (type) => `stats:${type}`,
};

// Cache middleware
async function cacheMiddleware(req, res, next) {
  const key = generateCacheKey(req);

  try {
    const cached = await client.get(key);
    if (cached) {
      return res.json(JSON.parse(cached));
    }
  } catch (err) {
    console.error('Cache error:', err);
  }

  // Store original send function
  const originalSend = res.json;
  res.json = function(data) {
    // Cache the response
    client.setex(key, getTTL(req), JSON.stringify(data));
    originalSend.call(this, data);
  };

  next();
}
```

### 3. Cache Invalidation Strategy

```javascript
// Event-based cache invalidation
class CacheInvalidator {
  constructor(redisClient) {
    this.redis = redisClient;
  }

  // Invalidate Pokémon-related caches
  async invalidatePokemon(pokemonId) {
    const patterns = [
      `pokemon:${pokemonId}`,
      `pokemon:list:*`,
      `pokemon:type:*`,
      `pokemon:search:*`
    ];

    for (const pattern of patterns) {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    }
  }

  // Invalidate user-specific caches
  async invalidateUserFavorites(userId) {
    await this.redis.del(`user:${userId}:favorites`);
  }

  // Scheduled cache refresh
  async refreshMaterializedView() {
    await db.query('REFRESH MATERIALIZED VIEW CONCURRENTLY pokemon_complete');
  }
}

// PostgreSQL NOTIFY/LISTEN for cache invalidation
async function setupCacheInvalidation(pgClient, redisClient) {
  const invalidator = new CacheInvalidator(redisClient);

  // Listen for database changes
  await pgClient.query('LISTEN pokemon_changes');
  await pgClient.query('LISTEN user_favorites_changes');

  pgClient.on('notification', async (msg) => {
    const payload = JSON.parse(msg.payload);

    switch (msg.channel) {
      case 'pokemon_changes':
        await invalidator.invalidatePokemon(payload.pokemon_id);
        break;
      case 'user_favorites_changes':
        await invalidator.invalidateUserFavorites(payload.user_id);
        break;
    }
  });
}
```

### 4. Application-Level Memory Cache

```javascript
// LRU cache for frequently accessed data
const LRU = require('lru-cache');

const memoryCache = new LRU({
  max: 500,                     // Maximum items
  maxAge: 1000 * 60 * 5,       // 5 minutes
  updateAgeOnGet: true,         // Refresh TTL on access
  stale: true                   // Return stale while updating
});

// Cache static data (types, abilities)
async function cacheStaticData() {
  const types = await db.query('SELECT * FROM types');
  const abilities = await db.query('SELECT * FROM abilities');

  memoryCache.set('types:all', types.rows, 1000 * 60 * 60); // 1 hour
  memoryCache.set('abilities:all', abilities.rows, 1000 * 60 * 60);
}

// Warm cache on application start
async function warmCache() {
  // Cache all 151 Pokémon basic data
  const pokemon = await db.query(`
    SELECT p.*, array_agg(t.name) as types
    FROM pokemon p
    LEFT JOIN pokemon_types pt ON p.id = pt.pokemon_id
    LEFT JOIN types t ON pt.type_id = t.id
    GROUP BY p.id
    ORDER BY p.id
  `);

  pokemon.rows.forEach(p => {
    memoryCache.set(`pokemon:${p.id}`, p);
  });

  console.log('Cache warmed with 151 Pokémon');
}
```

### 5. CDN Configuration

```javascript
// Express.js cache headers
app.use((req, res, next) => {
  // Static assets (sprites, images)
  if (req.path.match(/\.(png|jpg|jpeg|gif|svg)$/)) {
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year
  }

  // API responses for Pokémon data (mostly static)
  else if (req.path.match(/^\/api\/pokemon\/\d+$/)) {
    res.setHeader('Cache-Control', 'public, max-age=3600'); // 1 hour
    res.setHeader('Vary', 'Accept-Encoding');
  }

  // Search and filter results
  else if (req.path.match(/^\/api\/(search|filter)/)) {
    res.setHeader('Cache-Control', 'public, max-age=300'); // 5 minutes
    res.setHeader('Vary', 'Accept-Encoding, Authorization');
  }

  // User-specific data
  else if (req.path.match(/^\/api\/user/)) {
    res.setHeader('Cache-Control', 'private, no-cache');
  }

  next();
});
```

## Database Performance Tuning

### PostgreSQL Configuration (postgresql.conf)

```ini
# Memory settings for small dataset (151 Pokémon)
shared_buffers = 256MB          # 25% of RAM for small dataset
effective_cache_size = 1GB      # Total memory available for caching
work_mem = 4MB                  # Per-operation memory
maintenance_work_mem = 64MB     # For VACUUM, CREATE INDEX

# Connection settings
max_connections = 100            # Match your pool settings
superuser_reserved_connections = 3

# Checkpoint settings
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100

# Query planner
random_page_cost = 1.1          # SSD optimization
effective_io_concurrency = 200  # For SSDs
parallel_workers_per_gather = 2

# Logging for monitoring
log_min_duration_statement = 100  # Log slow queries (>100ms)
log_connections = on
log_disconnections = on
log_lock_waits = on
log_statement = 'mod'           # Log INSERT/UPDATE/DELETE

# Autovacuum (important for small, frequently updated tables)
autovacuum = on
autovacuum_max_workers = 2
autovacuum_naptime = 30s       # Check more frequently
```

### Index Maintenance Script

```sql
-- Regular maintenance tasks (run weekly)
-- Rebuild bloated indexes
REINDEX INDEX CONCURRENTLY idx_pokemon_name_trgm;
REINDEX INDEX CONCURRENTLY idx_stats_total;

-- Update statistics
ANALYZE pokemon;
ANALYZE stats;
ANALYZE pokemon_types;
ANALYZE user_favorites;

-- Vacuum tables (remove dead tuples)
VACUUM (ANALYZE) pokemon;
VACUUM (ANALYZE) user_favorites;

-- Check index usage and bloat
SELECT
    schemaname,
    tablename,
    indexname,
    pg_size_pretty(pg_relation_size(indexrelid)) AS index_size,
    idx_scan as index_scans
FROM pg_stat_user_indexes
ORDER BY pg_relation_size(indexrelid) DESC;
```

## Monitoring Queries

```sql
-- Current active connections
SELECT count(*) as connection_count
FROM pg_stat_activity
WHERE state = 'active';

-- Slow queries
SELECT
    mean_exec_time,
    calls,
    query
FROM pg_stat_statements
WHERE mean_exec_time > 100  -- queries slower than 100ms
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Cache hit ratio (should be > 99% for this dataset)
SELECT
    sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) AS cache_hit_ratio
FROM pg_statio_user_tables;

-- Table sizes
SELECT
    relname AS table_name,
    pg_size_pretty(pg_total_relation_size(relid)) AS total_size
FROM pg_stat_user_tables
ORDER BY pg_total_relation_size(relid) DESC;
```

## Security Best Practices

1. **Use environment variables** for all credentials
2. **Enable SSL/TLS** for database connections
3. **Implement Row Level Security** for user data
4. **Use prepared statements** to prevent SQL injection
5. **Rotate credentials** regularly
6. **Monitor failed authentication** attempts
7. **Implement rate limiting** on API endpoints
8. **Use read replicas** for read-heavy operations
9. **Regular backups** with point-in-time recovery
10. **Audit logging** for compliance

## Estimated Performance Metrics

With the optimized schema and caching strategy:

- **Pokemon list page**: < 10ms (from cache)
- **Pokemon detail**: < 5ms (from memory cache)
- **Search by name**: < 20ms (trigram index)
- **Filter by type**: < 15ms (indexed)
- **User favorites**: < 25ms (indexed + cache)
- **Stats aggregation**: < 30ms (materialized view)
- **Cache hit ratio**: > 95%
- **Database connections**: 20-50 concurrent
- **Memory usage**: < 500MB for application
- **Database size**: < 50MB total