import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Pokemon } from '../pokemon/entities/pokemon.entity';
import { Stats } from '../pokemon/entities/stats.entity';
import { Ability } from '../pokemon/entities/ability.entity';
import { PokemonAbility } from '../pokemon/entities/pokemon-ability.entity';
import { Type } from '../types/entities/type.entity';
import { PokemonType } from '../types/entities/pokemon-type.entity';
import { User } from '../auth/entities/user.entity';
import { Favorite } from '../favorites/entities/favorite.entity';

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  // Ensure password is always a string to prevent SASL authentication errors
  const password = String(configService.get<string>('DATABASE_PASSWORD', 'postgres') || 'postgres');

  return {
    type: 'postgres',
    host: configService.get<string>('DATABASE_HOST', 'localhost'),
    port: configService.get<number>('DATABASE_PORT', 5432),
    username: configService.get<string>('DATABASE_USERNAME', 'postgres'),
    password: password,
    database: configService.get<string>('DATABASE_NAME', 'pokedex'),
    entities: [Pokemon, Stats, Ability, PokemonAbility, Type, PokemonType, User, Favorite],
    synchronize: false, // Use migrations in production
    logging: configService.get('NODE_ENV') === 'development',
    ssl: configService.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
    poolSize: 20,
    extra: {
      max: 20,
      min: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    },
  };
};
