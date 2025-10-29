# Framework Implementation Guides

This document provides specific implementation patterns for each framework to ensure consistent API behavior across Next.js, NestJS, and SvelteKit.

---

## Table of Contents
1. [Next.js (App Router) Implementation](#nextjs-app-router)
2. [NestJS Implementation](#nestjs)
3. [SvelteKit Implementation](#sveltekit)
4. [Common Patterns](#common-patterns)

---

## Next.js (App Router)

### Project Structure

```
app/
├── api/
│   ├── pokemon/
│   │   ├── route.ts                 # GET /api/pokemon
│   │   ├── [id]/
│   │   │   └── route.ts             # GET /api/pokemon/:id
│   │   └── search/
│   │       └── route.ts             # GET /api/pokemon/search
│   ├── types/
│   │   └── route.ts                 # GET /api/types
│   ├── auth/
│   │   ├── register/
│   │   │   └── route.ts             # POST /api/auth/register
│   │   ├── login/
│   │   │   └── route.ts             # POST /api/auth/login
│   │   ├── logout/
│   │   │   └── route.ts             # POST /api/auth/logout
│   │   ├── refresh/
│   │   │   └── route.ts             # POST /api/auth/refresh
│   │   └── me/
│   │       └── route.ts             # GET /api/auth/me
│   └── favorites/
│       ├── route.ts                 # GET /api/favorites
│       └── [pokemonId]/
│           └── route.ts             # POST/DELETE /api/favorites/:pokemonId
├── lib/
│   ├── db.ts                        # Database client
│   ├── redis.ts                     # Redis client
│   ├── auth.ts                      # Auth utilities
│   └── cache.ts                     # Cache utilities
└── middleware.ts                    # Auth middleware
```

### Database Client Setup

```typescript
// app/lib/db.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const db = {
  query: async (text: string, params?: any[]) => {
    const start = Date.now();
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Query executed', { text, duration, rows: res.rowCount });
    return res;
  },
};
```

### Redis Client Setup

```typescript
// app/lib/redis.ts
import { createClient } from 'redis';

const redis = createClient({
  url: process.env.REDIS_URL,
  socket: {
    reconnectStrategy: (retries) => Math.min(retries * 100, 3000),
  },
});

redis.on('error', (err) => console.error('Redis error:', err));

// Connect on module import
redis.connect().catch(console.error);

export { redis };
```

### Example Route: List Pokémon

```typescript
// app/api/pokemon/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { redis } from '@/lib/redis';
import { CacheKeys } from '@/lib/cache';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const type = searchParams.get('type');
    const search = searchParams.get('search');
    const minStatTotal = searchParams.get('minStatTotal');
    const maxStatTotal = searchParams.get('maxStatTotal');
    const sortBy = searchParams.get('sortBy') || 'id';
    const sortOrder = searchParams.get('sortOrder') || 'asc';

    // Build cache key
    const cacheKey = CacheKeys.pokemonList({
      page,
      limit,
      type,
      search,
      minStatTotal: minStatTotal ? parseInt(minStatTotal) : undefined,
      maxStatTotal: maxStatTotal ? parseInt(maxStatTotal) : undefined,
      sortBy,
      sortOrder,
    });

    // Check cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      const data = JSON.parse(cached);
      return NextResponse.json({
        success: true,
        data: data.pokemon,
        meta: data.meta,
        error: null,
      });
    }

    // Build query
    let query = `
      SELECT
        pc.id,
        pc.national_dex_number,
        pc.name,
        pc.types,
        pc.sprite_url,
        pc.stat_total
      FROM pokemon_complete pc
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramCount = 1;

    if (type) {
      query += ` AND $${paramCount} = ANY(pc.types)`;
      params.push(type);
      paramCount++;
    }

    if (search) {
      query += ` AND pc.name ILIKE $${paramCount}`;
      params.push(`%${search}%`);
      paramCount++;
    }

    if (minStatTotal) {
      query += ` AND pc.stat_total >= $${paramCount}`;
      params.push(parseInt(minStatTotal));
      paramCount++;
    }

    if (maxStatTotal) {
      query += ` AND pc.stat_total <= $${paramCount}`;
      params.push(parseInt(maxStatTotal));
      paramCount++;
    }

    // Add sorting
    const sortColumn = sortBy === 'statTotal' ? 'stat_total' : sortBy;
    query += ` ORDER BY ${sortColumn} ${sortOrder.toUpperCase()}`;

    // Add pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    // Execute query
    const result = await db.query(query, params);

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM pokemon_complete pc
      WHERE 1=1
      ${type ? `AND $1 = ANY(pc.types)` : ''}
      ${search ? `AND pc.name ILIKE $${type ? 2 : 1}` : ''}
    `;
    const countParams = [type, search].filter(Boolean);
    const countResult = await db.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    const meta = {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      has_next: page * limit < total,
      has_prev: page > 1,
    };

    // Cache result
    const cacheData = { pokemon: result.rows, meta };
    await redis.setEx(cacheKey, 300, JSON.stringify(cacheData));

    return NextResponse.json({
      success: true,
      data: result.rows,
      meta,
      error: null,
    });
  } catch (error) {
    console.error('Error listing pokemon:', error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        meta: {},
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch pokemon',
        },
      },
      { status: 500 }
    );
  }
}
```

### Example: Protected Route

```typescript
// app/api/favorites/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  // User is already verified by middleware
  const userId = request.headers.get('x-user-id');

  if (!userId) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
      { status: 401 }
    );
  }

  try {
    const result = await db.query(
      `SELECT * FROM get_user_favorites($1)`,
      [userId]
    );

    return NextResponse.json({
      success: true,
      data: result.rows,
      meta: {},
      error: null,
    });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Server error' } },
      { status: 500 }
    );
  }
}
```

---

## NestJS

### Project Structure

```
src/
├── main.ts
├── app.module.ts
├── common/
│   ├── decorators/
│   │   └── current-user.decorator.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   ├── guards/
│   │   └── jwt-auth.guard.ts
│   ├── interceptors/
│   │   └── response.interceptor.ts
│   └── pipes/
│       └── validation.pipe.ts
├── config/
│   ├── database.config.ts
│   ├── redis.config.ts
│   └── jwt.config.ts
├── pokemon/
│   ├── pokemon.module.ts
│   ├── pokemon.controller.ts
│   ├── pokemon.service.ts
│   ├── dto/
│   │   ├── pokemon-list.dto.ts
│   │   └── pokemon-search.dto.ts
│   └── entities/
│       └── pokemon.entity.ts
├── types/
│   ├── types.module.ts
│   ├── types.controller.ts
│   └── types.service.ts
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── dto/
│   │   ├── register.dto.ts
│   │   └── login.dto.ts
│   └── strategies/
│       └── jwt.strategy.ts
└── favorites/
    ├── favorites.module.ts
    ├── favorites.controller.ts
    └── favorites.service.ts
```

### Response Interceptor

```typescript
// src/common/interceptors/response.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  success: boolean;
  data: T;
  meta: any;
  error: null;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map(data => ({
        success: true,
        data: data?.data ?? data,
        meta: data?.meta ?? {},
        error: null,
      }))
    );
  }
}
```

### Pokemon Controller

```typescript
// src/pokemon/pokemon.controller.ts
import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { PokemonService } from './pokemon.service';
import { PokemonListDto, PokemonSearchDto } from './dto';

@Controller('api/pokemon')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Get()
  async findAll(@Query() query: PokemonListDto) {
    return this.pokemonService.findAll(query);
  }

  @Get('search')
  async search(@Query() query: PokemonSearchDto) {
    return this.pokemonService.search(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const pokemon = await this.pokemonService.findOne(id);
    return { data: pokemon };
  }
}
```

### Pokemon Service with Caching

```typescript
// src/pokemon/pokemon.service.ts
import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Pool } from 'pg';
import { PokemonListDto } from './dto';

@Injectable()
export class PokemonService {
  constructor(
    @Inject('DATABASE_POOL') private db: Pool,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async findAll(dto: PokemonListDto) {
    const cacheKey = `pokemon:list:${JSON.stringify(dto)}`;

    // Check cache
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    // Build query
    const { page = 1, limit = 20, type, search, sortBy = 'id', sortOrder = 'asc' } = dto;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM pokemon_complete WHERE 1=1';
    const params: any[] = [];
    let paramCount = 1;

    if (type) {
      query += ` AND $${paramCount} = ANY(types)`;
      params.push(type);
      paramCount++;
    }

    if (search) {
      query += ` AND name ILIKE $${paramCount}`;
      params.push(`%${search}%`);
      paramCount++;
    }

    query += ` ORDER BY ${sortBy} ${sortOrder}`;
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await this.db.query(query, params);

    // Get total
    const countResult = await this.db.query('SELECT COUNT(*) FROM pokemon_complete');
    const total = parseInt(countResult.rows[0].count);

    const response = {
      data: result.rows,
      meta: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
        has_next: page * limit < total,
        has_prev: page > 1,
      },
    };

    // Cache for 5 minutes
    await this.cacheManager.set(cacheKey, response, 300000);

    return response;
  }

  async findOne(id: number) {
    const cacheKey = `pokemon:detail:${id}`;

    // Check cache
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    const result = await this.db.query(
      'SELECT * FROM pokemon_complete WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      throw new NotFoundException(`Pokemon with ID ${id} not found`);
    }

    const pokemon = result.rows[0];

    // Cache for 1 hour
    await this.cacheManager.set(cacheKey, pokemon, 3600000);

    return pokemon;
  }
}
```

### Auth Guard

```typescript
// src/common/guards/jwt-auth.guard.ts
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../../auth/auth.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('No token provided');
    }

    const token = authHeader.substring(7);

    try {
      const payload = this.authService.verifyAccessToken(token);
      request.user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

### Global Exception Filter

```typescript
// src/common/filters/http-exception.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let code = 'INTERNAL_ERROR';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && 'message' in exceptionResponse) {
        message = exceptionResponse.message as string;
      } else {
        message = exceptionResponse as string;
      }

      // Map status codes to error codes
      code = this.getErrorCode(status);
    }

    response.status(status).json({
      success: false,
      data: null,
      meta: {},
      error: {
        code,
        message,
      },
    });
  }

  private getErrorCode(status: number): string {
    const codeMap: Record<number, string> = {
      400: 'VALIDATION_ERROR',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'ALREADY_EXISTS',
      422: 'UNPROCESSABLE_ENTITY',
      429: 'RATE_LIMIT_EXCEEDED',
      500: 'INTERNAL_ERROR',
    };

    return codeMap[status] || 'INTERNAL_ERROR';
  }
}
```

### Main.ts Setup

```typescript
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  // Global interceptors
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Global filters
  app.useGlobalFilters(new HttpExceptionFilter());

  // CORS
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
  });

  await app.listen(3000);
}
bootstrap();
```

---

## SvelteKit

### Project Structure

```
src/
├── routes/
│   └── api/
│       ├── pokemon/
│       │   ├── +server.ts              # GET /api/pokemon
│       │   ├── [id]/
│       │   │   └── +server.ts          # GET /api/pokemon/:id
│       │   └── search/
│       │       └── +server.ts          # GET /api/pokemon/search
│       ├── types/
│       │   └── +server.ts              # GET /api/types
│       ├── auth/
│       │   ├── register/
│       │   │   └── +server.ts          # POST /api/auth/register
│       │   ├── login/
│       │   │   └── +server.ts          # POST /api/auth/login
│       │   ├── logout/
│       │   │   └── +server.ts          # POST /api/auth/logout
│       │   ├── refresh/
│       │   │   └── +server.ts          # POST /api/auth/refresh
│       │   └── me/
│       │       └── +server.ts          # GET /api/auth/me
│       └── favorites/
│           ├── +server.ts              # GET /api/favorites
│           └── [pokemonId]/
│               └── +server.ts          # POST/DELETE /api/favorites/:pokemonId
├── lib/
│   └── server/
│       ├── db.ts                       # Database client
│       ├── redis.ts                    # Redis client
│       ├── auth.ts                     # Auth utilities
│       └── cache.ts                    # Cache utilities
├── hooks.server.ts                     # Server hooks (auth middleware)
└── app.d.ts                            # Type definitions
```

### Response Helper

```typescript
// src/lib/server/response.ts
import { json, type NumericRange } from '@sveltejs/kit';

export function apiResponse<T>(
  data: T,
  meta: Record<string, any> = {},
  status: NumericRange<200, 599> = 200
) {
  return json(
    {
      success: true,
      data,
      meta,
      error: null,
    },
    { status }
  );
}

export function apiError(
  code: string,
  message: string,
  status: NumericRange<200, 599> = 500,
  details?: any[]
) {
  return json(
    {
      success: false,
      data: null,
      meta: {},
      error: { code, message, details },
    },
    { status }
  );
}
```

### Pokemon List Endpoint

```typescript
// src/routes/api/pokemon/+server.ts
import type { RequestHandler } from './$types';
import { apiResponse, apiError } from '$lib/server/response';
import { db } from '$lib/server/db';
import { redis } from '$lib/server/redis';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '20'), 100);
    const type = url.searchParams.get('type');
    const search = url.searchParams.get('search');
    const sortBy = url.searchParams.get('sortBy') || 'id';
    const sortOrder = url.searchParams.get('sortOrder') || 'asc';

    // Cache key
    const cacheKey = `pokemon:list:${JSON.stringify({ page, limit, type, search, sortBy, sortOrder })}`;

    // Check cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      const data = JSON.parse(cached);
      return apiResponse(data.pokemon, data.meta);
    }

    // Build query
    let query = 'SELECT * FROM pokemon_complete WHERE 1=1';
    const params: any[] = [];
    let paramCount = 1;

    if (type) {
      query += ` AND $${paramCount} = ANY(types)`;
      params.push(type);
      paramCount++;
    }

    if (search) {
      query += ` AND name ILIKE $${paramCount}`;
      params.push(`%${search}%`);
      paramCount++;
    }

    const offset = (page - 1) * limit;
    query += ` ORDER BY ${sortBy} ${sortOrder}`;
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    // Execute
    const result = await db.query(query, params);

    // Get total
    const countResult = await db.query('SELECT COUNT(*) FROM pokemon_complete');
    const total = parseInt(countResult.rows[0].count);

    const meta = {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      has_next: page * limit < total,
      has_prev: page > 1,
    };

    // Cache
    const cacheData = { pokemon: result.rows, meta };
    await redis.setEx(cacheKey, 300, JSON.stringify(cacheData));

    return apiResponse(result.rows, meta);
  } catch (error) {
    console.error('Error listing pokemon:', error);
    return apiError('INTERNAL_ERROR', 'Failed to fetch pokemon', 500);
  }
};
```

### Protected Endpoint Example

```typescript
// src/routes/api/favorites/+server.ts
import type { RequestHandler } from './$types';
import { apiResponse, apiError } from '$lib/server/response';
import { db } from '$lib/server/db';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) {
    return apiError('UNAUTHORIZED', 'Not authenticated', 401);
  }

  try {
    const result = await db.query(
      'SELECT * FROM get_user_favorites($1)',
      [locals.user.sub]
    );

    return apiResponse(result.rows);
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return apiError('INTERNAL_ERROR', 'Failed to fetch favorites', 500);
  }
};
```

### Hooks for Authentication

```typescript
// src/hooks.server.ts
import type { Handle } from '@sveltejs/kit';
import { verifyAccessToken } from '$lib/server/auth';
import { apiError } from '$lib/server/response';

const PROTECTED_ROUTES = ['/api/favorites', '/api/auth/me', '/api/auth/logout'];

export const handle: Handle = async ({ event, resolve }) => {
  // Check if route is protected
  const isProtected = PROTECTED_ROUTES.some(route =>
    event.url.pathname.startsWith(route)
  );

  if (isProtected) {
    const authHeader = event.request.headers.get('authorization');

    if (!authHeader?.startsWith('Bearer ')) {
      return apiError('UNAUTHORIZED', 'No token provided', 401);
    }

    const token = authHeader.substring(7);

    try {
      const payload = verifyAccessToken(token);
      event.locals.user = payload;
    } catch (error) {
      return apiError('UNAUTHORIZED', 'Invalid token', 401);
    }
  }

  return resolve(event);
};
```

---

## Common Patterns

### 1. Consistent Error Responses

All frameworks should return errors in this format:

```json
{
  "success": false,
  "data": null,
  "meta": {},
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

### 2. Pagination Meta

```json
{
  "page": 1,
  "limit": 20,
  "total": 151,
  "total_pages": 8,
  "has_next": true,
  "has_prev": false
}
```

### 3. Cache Key Generation

Use consistent hashing across all frameworks:

```typescript
function getCacheKey(namespace: string, params: Record<string, any>): string {
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = params[key];
      return acc;
    }, {} as Record<string, any>);

  return `pokedex:${namespace}:${JSON.stringify(sortedParams)}`;
}
```

### 4. Database Connection Pooling

All frameworks should use connection pooling:

```typescript
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### 5. Validation Schemas

Use Zod for consistent validation:

```typescript
import { z } from 'zod';

export const pokemonListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.string().optional(),
  search: z.string().optional(),
  minStatTotal: z.coerce.number().int().min(0).optional(),
  maxStatTotal: z.coerce.number().int().min(0).optional(),
  sortBy: z.enum(['id', 'name', 'statTotal', 'hp', 'attack', 'defense', 'speed']).default('id'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});
```

---

## Environment Variables

All frameworks should use these environment variables:

```.env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/pokedex

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-key-min-32-chars

# Application
NODE_ENV=development
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

---

## Summary

Each framework implements the same API contract using framework-specific patterns:

- **Next.js**: App Router with route handlers
- **NestJS**: Modular architecture with controllers/services
- **SvelteKit**: File-based routing with server endpoints

All implementations share:
- Same response format
- Same authentication flow
- Same caching strategy
- Same error handling
- Same validation logic