# Implementation Guide - Remaining Features

This document provides complete implementation code for the remaining API routes and frontend components.

## Remaining API Routes

### 1. Auth - Logout Route

**File: `app/api/auth/logout/route.ts`**

```typescript
import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/api-response';
import { redis } from '@/lib/redis';
import { ErrorCode, HttpStatus } from '@/types/api-types';

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return apiError(
        ErrorCode.UNAUTHORIZED,
        'Not authenticated',
        HttpStatus.UNAUTHORIZED
      );
    }

    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7);

    if (token) {
      // Blacklist token in Redis (expires in 1 hour)
      await redis.setEx(`blacklist:${token}`, 3600, 'true');
    }

    return apiSuccess({
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Error logging out:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to logout',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
```

### 2. Auth - Refresh Route

**File: `app/api/auth/refresh/route.ts`**

```typescript
import { NextRequest } from 'next/server';
import { verifyRefreshToken, generateAccessToken, generateRefreshToken, getTokenExpiration } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';
import { z } from 'zod';

const refreshSchema = z.object({
  refresh_token: z.string().min(1, 'Refresh token is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = refreshSchema.safeParse(body);
    if (!validation.success) {
      return apiError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid input data',
        HttpStatus.BAD_REQUEST,
        validation.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }))
      );
    }

    const { refresh_token } = validation.data;

    // Verify refresh token
    const payload = verifyRefreshToken(refresh_token);

    // Generate new tokens
    const tokenPayload = {
      sub: payload.sub,
      email: payload.email,
      username: payload.username,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);
    const { accessExpiresIn } = getTokenExpiration();

    const data = {
      tokens: {
        access_token: accessToken,
        refresh_token: refreshToken,
        token_type: 'Bearer' as const,
        expires_in: accessExpiresIn,
      },
    };

    return apiSuccess(data);
  } catch (error) {
    console.error('Error refreshing token:', error);
    return apiError(
      ErrorCode.TOKEN_INVALID,
      'Invalid or expired refresh token',
      HttpStatus.UNAUTHORIZED
    );
  }
}
```

### 3. Auth - Me Route

**File: `app/api/auth/me/route.ts`**

```typescript
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return apiError(
        ErrorCode.UNAUTHORIZED,
        'Not authenticated',
        HttpStatus.UNAUTHORIZED
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return apiError(
        ErrorCode.NOT_FOUND,
        'User not found',
        HttpStatus.NOT_FOUND
      );
    }

    const data = {
      id: user.id,
      email: user.email,
      username: user.username || undefined,
      display_name: user.displayName || undefined,
      avatar_url: user.avatarUrl || undefined,
      created_at: user.createdAt.toISOString(),
    };

    return apiSuccess(data);
  } catch (error) {
    console.error('Error fetching user:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to fetch user profile',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
```

### 4. Favorites - List Route

**File: `app/api/favorites/route.ts`**

```typescript
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCachedData, setCachedData, CacheKeys, deleteCachedData } from '@/lib/redis';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return apiError(
        ErrorCode.UNAUTHORIZED,
        'Not authenticated',
        HttpStatus.UNAUTHORIZED
      );
    }

    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const sortBy = (searchParams.get('sortBy') || 'created_at') as 'created_at' | 'pokemon_id' | 'pokemon_name';
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';

    const cacheKey = CacheKeys.userFavorites(userId, { page, limit, sortBy, sortOrder });

    // Check cache
    const cached = await getCachedData(cacheKey);
    if (cached) {
      return apiSuccess(cached.data, cached.meta);
    }

    // Determine orderBy
    const orderBy: any = {};
    if (sortBy === 'created_at') {
      orderBy.createdAt = sortOrder;
    } else if (sortBy === 'pokemon_id') {
      orderBy.pokemonId = sortOrder;
    } else {
      orderBy.pokemon = { name: sortOrder };
    }

    const skip = (page - 1) * limit;

    const [favorites, total] = await Promise.all([
      prisma.userFavorite.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy,
        include: {
          pokemon: {
            include: {
              types: {
                include: {
                  type: true,
                },
                orderBy: {
                  slot: 'asc',
                },
              },
              stats: true,
            },
          },
        },
      }),
      prisma.userFavorite.count({ where: { userId } }),
    ]);

    const data = favorites.map((fav) => ({
      pokemon_id: fav.pokemonId,
      pokemon: {
        id: fav.pokemon.id,
        national_dex_number: fav.pokemon.nationalDexNumber,
        name: fav.pokemon.name,
        types: fav.pokemon.types.map((t) => t.type.name),
        sprite_url: fav.pokemon.spriteUrl || '',
        stat_total: fav.pokemon.stats?.total || 0,
      },
      notes: fav.notes || undefined,
      created_at: fav.createdAt.toISOString(),
    }));

    const meta = {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      has_next: page * limit < total,
      has_prev: page > 1,
    };

    // Cache for 1 minute
    await setCachedData(cacheKey, { data, meta }, 60);

    return apiSuccess(data, meta);
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to fetch favorites',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
```

### 5. Favorites - Add/Remove Route

**File: `app/api/favorites/[pokemonId]/route.ts`**

```typescript
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { deleteCachedData, CacheKeys } from '@/lib/redis';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';
import { z } from 'zod';

const addFavoriteSchema = z.object({
  notes: z.string().max(500).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ pokemonId: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return apiError(ErrorCode.UNAUTHORIZED, 'Not authenticated', HttpStatus.UNAUTHORIZED);
    }

    const { pokemonId: pokemonIdStr } = await params;
    const pokemonId = parseInt(pokemonIdStr);

    if (isNaN(pokemonId) || pokemonId < 1 || pokemonId > 151) {
      return apiError(ErrorCode.VALIDATION_ERROR, 'Invalid Pokemon ID', HttpStatus.BAD_REQUEST);
    }

    const body = await request.json().catch(() => ({}));
    const validation = addFavoriteSchema.safeParse(body);
    if (!validation.success) {
      return apiError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid input data',
        HttpStatus.BAD_REQUEST,
        validation.error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }))
      );
    }

    const { notes } = validation.data;

    // Check if Pokemon exists
    const pokemon = await prisma.pokemon.findUnique({
      where: { id: pokemonId },
      include: {
        types: {
          include: { type: true },
          orderBy: { slot: 'asc' },
        },
        stats: true,
      },
    });

    if (!pokemon) {
      return apiError(ErrorCode.NOT_FOUND, 'Pokemon not found', HttpStatus.NOT_FOUND);
    }

    // Check if already favorited
    const existing = await prisma.userFavorite.findUnique({
      where: {
        userId_pokemonId: {
          userId,
          pokemonId,
        },
      },
    });

    if (existing) {
      return apiError(
        ErrorCode.ALREADY_EXISTS,
        'Pokemon already in favorites',
        HttpStatus.BAD_REQUEST
      );
    }

    // Add to favorites
    const favorite = await prisma.userFavorite.create({
      data: {
        userId,
        pokemonId,
        notes: notes || null,
      },
    });

    // Invalidate cache
    await deleteCachedData(CacheKeys.userFavorites(userId, {}));

    const data = {
      pokemon_id: favorite.pokemonId,
      pokemon: {
        id: pokemon.id,
        national_dex_number: pokemon.nationalDexNumber,
        name: pokemon.name,
        types: pokemon.types.map((t) => t.type.name),
        sprite_url: pokemon.spriteUrl || '',
        stat_total: pokemon.stats?.total || 0,
      },
      notes: favorite.notes || undefined,
      created_at: favorite.createdAt.toISOString(),
    };

    return apiSuccess(data, {}, HttpStatus.CREATED);
  } catch (error) {
    console.error('Error adding favorite:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to add favorite',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ pokemonId: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return apiError(ErrorCode.UNAUTHORIZED, 'Not authenticated', HttpStatus.UNAUTHORIZED);
    }

    const { pokemonId: pokemonIdStr } = await params;
    const pokemonId = parseInt(pokemonIdStr);

    if (isNaN(pokemonId) || pokemonId < 1 || pokemonId > 151) {
      return apiError(ErrorCode.VALIDATION_ERROR, 'Invalid Pokemon ID', HttpStatus.BAD_REQUEST);
    }

    // Check if favorite exists
    const favorite = await prisma.userFavorite.findUnique({
      where: {
        userId_pokemonId: {
          userId,
          pokemonId,
        },
      },
    });

    if (!favorite) {
      return apiError(
        ErrorCode.NOT_FOUND,
        'Pokemon not in favorites',
        HttpStatus.NOT_FOUND
      );
    }

    // Remove from favorites
    await prisma.userFavorite.delete({
      where: {
        userId_pokemonId: {
          userId,
          pokemonId,
        },
      },
    });

    // Invalidate cache
    await deleteCachedData(CacheKeys.userFavorites(userId, {}));

    return apiSuccess({
      message: 'Pokemon removed from favorites',
    });
  } catch (error) {
    console.error('Error removing favorite:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to remove favorite',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
```

## Frontend Components

### 1. TypeBadge Component

**File: `components/TypeBadge.tsx`**

```typescript
interface TypeBadgeProps {
  type: string;
  className?: string;
}

export function TypeBadge({ type, className = '' }: TypeBadgeProps) {
  const colors: Record<string, { bg: string; text: string }> = {
    normal: { bg: '#A8A878', text: '#2C2C2C' },
    fire: { bg: '#F08030', text: '#FFFFFF' },
    water: { bg: '#6890F0', text: '#FFFFFF' },
    electric: { bg: '#F8D030', text: '#2C2C2C' },
    grass: { bg: '#78C850', text: '#2C2C2C' },
    ice: { bg: '#98D8D8', text: '#2C2C2C' },
    fighting: { bg: '#C03028', text: '#FFFFFF' },
    poison: { bg: '#A040A0', text: '#FFFFFF' },
    ground: { bg: '#E0C068', text: '#2C2C2C' },
    flying: { bg: '#A890F0', text: '#FFFFFF' },
    psychic: { bg: '#F85888', text: '#FFFFFF' },
    bug: { bg: '#A8B820', text: '#2C2C2C' },
    rock: { bg: '#B8A038', text: '#FFFFFF' },
    ghost: { bg: '#705898', text: '#FFFFFF' },
    dragon: { bg: '#7038F8', text: '#FFFFFF' },
    dark: { bg: '#705848', text: '#FFFFFF' },
    steel: { bg: '#B8B8D0', text: '#2C2C2C' },
    fairy: { bg: '#EE99AC', text: '#2C2C2C' },
  };

  const color = colors[type.toLowerCase()] || colors.normal;

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${className}`}
      style={{
        backgroundColor: color.bg,
        color: color.text,
      }}
    >
      {type}
    </span>
  );
}
```

### 2. StatBar Component

**File: `components/StatBar.tsx`**

```typescript
interface StatBarProps {
  name: string;
  value: number;
  max?: number;
  color?: string;
}

export function StatBar({ name, value, max = 255, color }: StatBarProps) {
  const percentage = (value / max) * 100;

  const statColors: Record<string, string> = {
    hp: '#FF5959',
    attack: '#F5AC78',
    defense: '#FAE078',
    special_attack: '#9DB7F5',
    special_defense: '#A7DB8D',
    speed: '#FA92B2',
  };

  const barColor = color || statColors[name.toLowerCase().replace(' ', '_')] || '#A8A878';

  return (
    <div className="flex items-center gap-4">
      <div className="w-32 text-sm font-medium capitalize text-gray-700">
        {name.replace('_', ' ')}
      </div>
      <div className="flex-1 bg-gray-200 rounded-full h-6 relative overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
          style={{
            width: `${percentage}%`,
            backgroundColor: barColor,
          }}
        >
          <span className="text-xs font-bold text-white">{value}</span>
        </div>
      </div>
      <div className="w-12 text-sm text-gray-600">{value}</div>
    </div>
  );
}
```

### 3. Pokemon Detail Page

**File: `app/pokemon/[id]/page.tsx`**

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { use } from 'react';
import { PokemonDetail, ApiResponse } from '@/types/api-types';
import { TypeBadge } from '@/components/TypeBadge';
import { StatBar } from '@/components/StatBar';

async function fetchPokemon(id: string): Promise<ApiResponse<PokemonDetail>> {
  const res = await fetch(`/api/pokemon/${id}`);
  if (!res.ok) throw new Error('Failed to fetch pokemon');
  return res.json();
}

export default function PokemonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data, isLoading, error } = useQuery({
    queryKey: ['pokemon', id],
    queryFn: () => fetchPokemon(id),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl">Loading Pokemon...</p>
      </div>
    );
  }

  if (error || !data?.success) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-error">Failed to load Pokemon</p>
      </div>
    );
  }

  const pokemon = data.data;

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-white py-6 shadow-pokedex">
        <div className="container mx-auto px-4">
          <a href="/" className="text-sm hover:underline mb-2 block">
            ← Back to Pokédex
          </a>
          <h1 className="text-4xl font-heading font-bold capitalize">{pokemon.name}</h1>
          <p className="text-lg mt-2">
            #{pokemon.national_dex_number.toString().padStart(3, '0')}
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-surface rounded-lg shadow-lg p-8">
            {pokemon.artwork_url && (
              <img
                src={pokemon.artwork_url}
                alt={pokemon.name}
                className="w-full max-w-md mx-auto"
              />
            )}
            <div className="flex justify-center gap-3 mt-6">
              {pokemon.types.map((type) => (
                <TypeBadge key={type.id} type={type.name} className="text-base px-4 py-2" />
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-surface rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-heading font-bold mb-4">Information</h2>
              <div className="space-y-2">
                <p><span className="font-semibold">Species:</span> {pokemon.species}</p>
                <p><span className="font-semibold">Height:</span> {pokemon.height}m</p>
                <p><span className="font-semibold">Weight:</span> {pokemon.weight}kg</p>
                <p><span className="font-semibold">Base Experience:</span> {pokemon.base_experience}</p>
                {pokemon.is_legendary && (
                  <p className="text-primary font-bold">⭐ Legendary</p>
                )}
                {pokemon.is_mythical && (
                  <p className="text-secondary font-bold">✨ Mythical</p>
                )}
              </div>
            </div>

            <div className="bg-surface rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-heading font-bold mb-4">Abilities</h2>
              <div className="space-y-2">
                {pokemon.abilities.map((ability, idx) => (
                  <div key={idx} className="border-l-4 border-primary pl-4">
                    <p className="font-semibold">
                      {ability.name}
                      {ability.is_hidden && <span className="text-xs ml-2 text-gray-500">(Hidden)</span>}
                    </p>
                    <p className="text-sm text-gray-600">{ability.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-heading font-bold mb-4">Base Stats</h2>
              <div className="space-y-3">
                {pokemon.stats && (
                  <>
                    <StatBar name="HP" value={pokemon.stats.hp} />
                    <StatBar name="Attack" value={pokemon.stats.attack} />
                    <StatBar name="Defense" value={pokemon.stats.defense} />
                    <StatBar name="Sp. Attack" value={pokemon.stats.special_attack} />
                    <StatBar name="Sp. Defense" value={pokemon.stats.special_defense} />
                    <StatBar name="Speed" value={pokemon.stats.speed} />
                    <div className="pt-4 border-t-2 border-gray-200">
                      <StatBar name="Total" value={pokemon.stats.total} max={720} color="#4CAF50" />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-surface rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-heading font-bold mb-4">Description</h2>
          <p className="text-gray-700 leading-relaxed">{pokemon.description}</p>
        </div>
      </main>
    </div>
  );
}
```

## Quick Start Commands

After implementing all files:

```bash
# Install dependencies
npm install

# Generate Prisma Client
npm run prisma:generate

# Run development server
npm run dev
```

## Testing the API

```bash
# Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","username":"testuser"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get Pokemon list
curl http://localhost:3000/api/pokemon?page=1&limit=20

# Get Pokemon detail
curl http://localhost:3000/api/pokemon/25

# Add to favorites (requires auth token)
curl -X POST http://localhost:3000/api/favorites/25 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notes":"My favorite!"}'
```
