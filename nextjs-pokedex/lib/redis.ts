import { createClient } from 'redis';

const globalForRedis = globalThis as unknown as {
  redis: ReturnType<typeof createClient> | undefined;
};

export const redis =
  globalForRedis.redis ??
  createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
      reconnectStrategy: (retries) => Math.min(retries * 100, 3000),
    },
  });

redis.on('error', (err) => console.error('Redis Client Error:', err));
redis.on('connect', () => console.log('Redis Connected'));

if (!redis.isOpen) {
  redis.connect().catch(console.error);
}

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis;

export async function getCachedData<T>(key: string): Promise<T | null> {
  try {
    const cached = await redis.get(key);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error('Redis GET error:', error);
    return null;
  }
}

export async function setCachedData(
  key: string,
  data: any,
  ttlSeconds: number = 300
): Promise<void> {
  try {
    await redis.setEx(key, ttlSeconds, JSON.stringify(data));
  } catch (error) {
    console.error('Redis SET error:', error);
  }
}

export async function deleteCachedData(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch (error) {
    console.error('Redis DEL error:', error);
  }
}

export const CacheKeys = {
  pokemonList: (params: Record<string, any> = {}) =>
    `pokemon:list:${JSON.stringify(params)}`,
  pokemonDetail: (id: number) => `pokemon:detail:${id}`,
  pokemonSearch: (params: Record<string, any>) =>
    `pokemon:search:${JSON.stringify(params)}`,
  types: () => 'types:all',
  userFavorites: (userId: string, params: Record<string, any> = {}) =>
    `user:${userId}:favorites:${JSON.stringify(params)}`,
  userProfile: (userId: string) => `user:${userId}:profile`,
} as const;
