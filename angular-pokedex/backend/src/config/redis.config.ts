import { CacheModuleOptions } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-yet';

export const getRedisConfig = async (
  configService: ConfigService,
): Promise<CacheModuleOptions> => ({
  store: await redisStore({
    socket: {
      host: configService.get('REDIS_HOST'),
      port: configService.get<number>('REDIS_PORT'),
    },
    password: configService.get('REDIS_PASSWORD'),
    database: configService.get<number>('REDIS_DB', 0),
  }),
  ttl: configService.get<number>('CACHE_TTL', 300) * 1000, // Convert to milliseconds
  max: configService.get<number>('CACHE_MAX_ITEMS', 1000),
});
