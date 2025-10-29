# Caching Strategy for Pokédex API

## Overview
This document outlines the caching strategy using Redis for the Pokédex API. Proper caching is critical for performance, especially for read-heavy operations like listing and retrieving Pokémon data.

---

## Cache Layers

### 1. API Response Cache (Redis)
- **Purpose**: Cache expensive database queries and aggregated results
- **Storage**: Redis with structured key patterns
- **Invalidation**: Time-based (TTL) and event-driven

### 2. Database Query Cache (PostgreSQL)
- **Purpose**: Leverage materialized views for complex joins
- **Storage**: `pokemon_complete` materialized view
- **Refresh**: Periodic refresh (once daily or on-demand)

### 3. HTTP Cache Headers
- **Purpose**: Enable browser and CDN caching
- **Implementation**: ETags, Cache-Control headers
- **Scope**: Public endpoints only (not authenticated endpoints)

---

## Cache Key Patterns

### Pattern Structure
```
{namespace}:{entity}:{identifier}:{params_hash}
```

### Key Examples

#### Pokémon List
```
pokemon:list:page=1&limit=20&type=Fire
pokemon:list:page=1&limit=20&search=pika
pokemon:list:page=1&limit=20&minStatTotal=400
```

#### Pokémon Detail
```
pokemon:detail:1
pokemon:detail:25
pokemon:detail:150
```

#### Search Results
```
pokemon:search:q=pika&types=Electric&page=1
pokemon:search:q=fire&minAttack=80&maxAttack=120
```

#### Types List
```
types:all
```

#### User Favorites
```
user:{userId}:favorites:page=1&limit=20
user:{userId}:favorites:sortBy=created_at
```

#### User Profile
```
user:{userId}:profile
```

---

## TTL Configuration

| Cache Type | TTL | Rationale |
|------------|-----|-----------|
| Pokémon List | 5 minutes | Balances freshness with performance; lists change rarely |
| Pokémon Detail | 1 hour | Individual Pokémon rarely change; long TTL acceptable |
| Search Results | 5 minutes | Same as list queries |
| Types List | 24 hours | Types are static; very long TTL |
| User Favorites | 2 minutes | User-specific; needs fresher data |
| User Profile | 5 minutes | User data changes infrequently |

---

## Cache Implementation

### Redis Key Structure

```typescript
// Cache configuration
const CACHE_TTL = {
  POKEMON_LIST: 300,      // 5 minutes
  POKEMON_DETAIL: 3600,   // 1 hour
  TYPES: 86400,           // 24 hours
  USER_FAVORITES: 120,    // 2 minutes
  USER_PROFILE: 300,      // 5 minutes
};

// Cache key generator
function getCacheKey(namespace: string, identifier: string, params?: Record<string, any>): string {
  const paramsHash = params
    ? `:${createHash('md5').update(JSON.stringify(params)).digest('hex').slice(0, 8)}`
    : '';
  return `pokedex:${namespace}:${identifier}${paramsHash}`;
}
```

### Cache Wrapper Pattern

```typescript
async function withCache<T>(
  key: string,
  ttl: number,
  fallback: () => Promise<T>
): Promise<T> {
  // Try to get from cache
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }

  // Cache miss - fetch from database
  const data = await fallback();

  // Store in cache (fire and forget)
  redis.setex(key, ttl, JSON.stringify(data)).catch(err => {
    console.error('Cache write failed:', err);
  });

  return data;
}
```

---

## Cache Invalidation Strategies

### 1. Time-Based Invalidation (TTL)
- **Primary Strategy**: All cache entries have TTL
- **Pros**: Simple, automatic, prevents stale data
- **Cons**: May serve slightly stale data before expiration

### 2. Event-Driven Invalidation
Invalidate cache when data changes (if CRUD operations are added):

```typescript
// On Pokémon update
async function onPokemonUpdate(pokemonId: number) {
  // Invalidate specific Pokémon
  await redis.del(`pokedex:pokemon:detail:${pokemonId}`);

  // Invalidate list caches (pattern-based deletion)
  await invalidatePattern('pokedex:pokemon:list:*');
  await invalidatePattern('pokedex:pokemon:search:*');
}

// Helper for pattern-based deletion
async function invalidatePattern(pattern: string) {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
```

### 3. Tag-Based Invalidation
Group related cache entries:

```typescript
// Tag cache entries
const tags = {
  pokemon: (id: number) => `tag:pokemon:${id}`,
  type: (type: string) => `tag:type:${type}`,
  user: (userId: string) => `tag:user:${userId}`,
};

// Invalidate all entries with a tag
async function invalidateByTag(tag: string) {
  const keys = await redis.smembers(tag);
  if (keys.length > 0) {
    await redis.del(...keys);
    await redis.del(tag);
  }
}
```

---

## Cache Warming

### Preload Common Data on Startup

```typescript
async function warmCache() {
  console.log('Warming cache...');

  // Warm types (loaded on every page)
  const types = await db.query('SELECT * FROM types ORDER BY id');
  await redis.setex('pokedex:types:all', CACHE_TTL.TYPES, JSON.stringify(types));

  // Warm first page of Pokémon
  const firstPage = await db.query(`
    SELECT * FROM pokemon_complete
    ORDER BY id
    LIMIT 20
  `);
  await redis.setex(
    'pokedex:pokemon:list:page=1&limit=20',
    CACHE_TTL.POKEMON_LIST,
    JSON.stringify(firstPage)
  );

  // Warm popular Pokémon (starter Pokémon, legendaries)
  const popularIds = [1, 4, 7, 25, 144, 145, 146, 150, 151];
  for (const id of popularIds) {
    const pokemon = await db.query('SELECT * FROM pokemon_complete WHERE id = $1', [id]);
    await redis.setex(
      `pokedex:pokemon:detail:${id}`,
      CACHE_TTL.POKEMON_DETAIL,
      JSON.stringify(pokemon)
    );
  }

  console.log('Cache warming complete');
}
```

---

## Framework-Specific Implementation

### Next.js (App Router)

```typescript
// app/lib/cache.ts
import { redis } from './redis';

export async function getCachedPokemonList(params: PokemonListParams) {
  const key = getCacheKey('pokemon', 'list', params);

  return withCache(key, CACHE_TTL.POKEMON_LIST, async () => {
    const pokemon = await db.query(/* ... */);
    return pokemon;
  });
}

// Use Next.js cache alongside Redis
export const getPokemon = cache(async (id: number) => {
  const key = getCacheKey('pokemon', 'detail', { id });

  return withCache(key, CACHE_TTL.POKEMON_DETAIL, async () => {
    const pokemon = await db.query(/* ... */);
    return pokemon;
  });
});
```

### NestJS

```typescript
// pokemon.service.ts
import { Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';

@Injectable()
export class PokemonService {
  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private db: DatabaseService,
  ) {}

  async findAll(params: PokemonListParams) {
    const key = getCacheKey('pokemon', 'list', params);

    // Check cache
    const cached = await this.cacheManager.get<PokemonSummary[]>(key);
    if (cached) return cached;

    // Fetch from DB
    const pokemon = await this.db.query(/* ... */);

    // Store in cache
    await this.cacheManager.set(key, pokemon, CACHE_TTL.POKEMON_LIST * 1000);

    return pokemon;
  }
}
```

### SvelteKit

```typescript
// src/lib/server/cache.ts
import { redis } from './redis';

export async function load({ params, url }) {
  const searchParams = Object.fromEntries(url.searchParams);
  const key = getCacheKey('pokemon', 'list', searchParams);

  const pokemon = await withCache(key, CACHE_TTL.POKEMON_LIST, async () => {
    return await db.query(/* ... */);
  });

  return { pokemon };
}
```

---

## Cache Monitoring

### Key Metrics to Track

1. **Hit Rate**: `hits / (hits + misses)`
2. **Miss Rate**: `misses / (hits + misses)`
3. **Average TTL**: Track how long before entries expire
4. **Memory Usage**: Monitor Redis memory consumption
5. **Eviction Count**: Track cache evictions due to memory pressure

### Redis Commands for Monitoring

```bash
# Get cache statistics
redis-cli INFO stats

# Monitor cache operations in real-time
redis-cli MONITOR

# Check memory usage
redis-cli INFO memory

# Count keys by pattern
redis-cli --scan --pattern 'pokedex:pokemon:*' | wc -l
```

### Application Metrics

```typescript
// Track cache hits/misses
let cacheHits = 0;
let cacheMisses = 0;

async function withCacheMetrics<T>(
  key: string,
  ttl: number,
  fallback: () => Promise<T>
): Promise<T> {
  const cached = await redis.get(key);

  if (cached) {
    cacheHits++;
    console.log(`Cache hit: ${key} (hit rate: ${(cacheHits / (cacheHits + cacheMisses) * 100).toFixed(2)}%)`);
    return JSON.parse(cached);
  }

  cacheMisses++;
  console.log(`Cache miss: ${key} (miss rate: ${(cacheMisses / (cacheHits + cacheMisses) * 100).toFixed(2)}%)`);

  const data = await fallback();
  await redis.setex(key, ttl, JSON.stringify(data));

  return data;
}
```

---

## Best Practices

### 1. Consistent Hashing for Parameters
- Always serialize query parameters in the same order
- Use consistent JSON stringification
- Consider MD5 hashing for very long parameter strings

### 2. Graceful Degradation
- Never fail requests if cache is unavailable
- Always have a fallback to database

```typescript
async function withCache<T>(key: string, ttl: number, fallback: () => Promise<T>): Promise<T> {
  try {
    const cached = await redis.get(key);
    if (cached) return JSON.parse(cached);
  } catch (err) {
    console.error('Redis read error:', err);
    // Continue to fallback
  }

  const data = await fallback();

  try {
    await redis.setex(key, ttl, JSON.stringify(data));
  } catch (err) {
    console.error('Redis write error:', err);
    // Continue - data already fetched
  }

  return data;
}
```

### 3. Avoid Cache Stampede
- Use locking to prevent multiple requests from hitting database simultaneously

```typescript
import { Mutex } from 'async-mutex';

const mutexes = new Map<string, Mutex>();

async function withCacheLock<T>(key: string, ttl: number, fallback: () => Promise<T>): Promise<T> {
  // Quick cache check
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);

  // Get or create mutex for this key
  if (!mutexes.has(key)) {
    mutexes.set(key, new Mutex());
  }
  const mutex = mutexes.get(key)!;

  // Acquire lock
  const release = await mutex.acquire();

  try {
    // Double-check cache after acquiring lock
    const cachedAfterLock = await redis.get(key);
    if (cachedAfterLock) return JSON.parse(cachedAfterLock);

    // Fetch and cache
    const data = await fallback();
    await redis.setex(key, ttl, JSON.stringify(data));
    return data;
  } finally {
    release();
  }
}
```

### 4. Compression for Large Objects
- Compress large cache entries to save memory

```typescript
import zlib from 'zlib';
import { promisify } from 'util';

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

async function setCacheCompressed(key: string, data: any, ttl: number) {
  const json = JSON.stringify(data);
  const compressed = await gzip(json);
  await redis.setex(key, ttl, compressed);
}

async function getCacheCompressed<T>(key: string): Promise<T | null> {
  const compressed = await redis.getBuffer(key);
  if (!compressed) return null;

  const decompressed = await gunzip(compressed);
  return JSON.parse(decompressed.toString());
}
```

---

## Testing Cache Behavior

### Unit Tests

```typescript
describe('Cache', () => {
  beforeEach(async () => {
    await redis.flushdb();
  });

  it('should cache pokemon list', async () => {
    const params = { page: 1, limit: 20 };

    // First call - cache miss
    const result1 = await getCachedPokemonList(params);
    expect(result1).toBeDefined();

    // Second call - cache hit
    const result2 = await getCachedPokemonList(params);
    expect(result2).toEqual(result1);
  });

  it('should expire after TTL', async () => {
    const key = 'test:key';
    await redis.setex(key, 1, JSON.stringify({ data: 'test' }));

    const cached1 = await redis.get(key);
    expect(cached1).not.toBeNull();

    // Wait for expiration
    await new Promise(resolve => setTimeout(resolve, 1100));

    const cached2 = await redis.get(key);
    expect(cached2).toBeNull();
  });
});
```

---

## Redis Configuration

### Production Settings

```conf
# redis.conf

# Maximum memory (adjust based on your needs)
maxmemory 2gb

# Eviction policy - remove least recently used keys when memory limit reached
maxmemory-policy allkeys-lru

# Persistence (optional - cache can be rebuilt)
save ""
appendonly no

# Performance tuning
timeout 300
tcp-keepalive 60

# Logging
loglevel notice
```

### Connection Pool

```typescript
import { createClient } from 'redis';

const redis = createClient({
  url: process.env.REDIS_URL,
  socket: {
    connectTimeout: 10000,
    reconnectStrategy: (retries) => {
      if (retries > 10) return new Error('Max reconnection attempts reached');
      return Math.min(retries * 100, 3000);
    },
  },
});

redis.on('error', (err) => console.error('Redis error:', err));
redis.on('connect', () => console.log('Redis connected'));
redis.on('reconnecting', () => console.log('Redis reconnecting'));

await redis.connect();
```

---

## Summary

- **Use Redis** for all API response caching
- **TTL-based expiration** as primary invalidation strategy
- **Pattern-based cache keys** for easy invalidation and monitoring
- **Graceful degradation** when cache is unavailable
- **Monitor metrics** to optimize TTL and identify bottlenecks
- **Framework-agnostic** - patterns apply to Next.js, NestJS, and SvelteKit