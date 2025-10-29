import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCachedData, setCachedData, CacheKeys } from '@/lib/redis';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const q = searchParams.get('q');
    if (!q || q.length < 2) {
      return apiError(
        ErrorCode.VALIDATION_ERROR,
        'Search query must be at least 2 characters',
        HttpStatus.BAD_REQUEST
      );
    }

    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const types = searchParams.get('types')?.split(',').filter(Boolean);
    const abilities = searchParams.get('abilities')?.split(',').filter(Boolean);
    const minHp = searchParams.get('minHp') ? parseInt(searchParams.get('minHp')!) : undefined;
    const maxHp = searchParams.get('maxHp') ? parseInt(searchParams.get('maxHp')!) : undefined;
    const minAttack = searchParams.get('minAttack')
      ? parseInt(searchParams.get('minAttack')!)
      : undefined;
    const maxAttack = searchParams.get('maxAttack')
      ? parseInt(searchParams.get('maxAttack')!)
      : undefined;
    const minDefense = searchParams.get('minDefense')
      ? parseInt(searchParams.get('minDefense')!)
      : undefined;
    const maxDefense = searchParams.get('maxDefense')
      ? parseInt(searchParams.get('maxDefense')!)
      : undefined;
    const minSpeed = searchParams.get('minSpeed')
      ? parseInt(searchParams.get('minSpeed')!)
      : undefined;
    const maxSpeed = searchParams.get('maxSpeed')
      ? parseInt(searchParams.get('maxSpeed')!)
      : undefined;

    // Build cache key
    const cacheParams = {
      q,
      page,
      limit,
      types,
      abilities,
      minHp,
      maxHp,
      minAttack,
      maxAttack,
      minDefense,
      maxDefense,
      minSpeed,
      maxSpeed,
    };
    const cacheKey = CacheKeys.pokemonSearch(cacheParams);

    // Check cache
    const cached = await getCachedData(cacheKey);
    if (cached) {
      return apiSuccess(cached.data, cached.meta);
    }

    // Build where clause
    const where: any = {
      name: {
        contains: q,
        mode: 'insensitive',
      },
    };

    if (types && types.length > 0) {
      where.types = {
        some: {
          type: {
            name: {
              in: types,
              mode: 'insensitive',
            },
          },
        },
      };
    }

    if (abilities && abilities.length > 0) {
      where.abilities = {
        some: {
          ability: {
            name: {
              in: abilities,
              mode: 'insensitive',
            },
          },
        },
      };
    }

    // Stats filters
    const statsFilter: any = {};
    if (minHp !== undefined) statsFilter.hp = { gte: minHp };
    if (maxHp !== undefined) statsFilter.hp = { ...statsFilter.hp, lte: maxHp };
    if (minAttack !== undefined) statsFilter.attack = { gte: minAttack };
    if (maxAttack !== undefined) statsFilter.attack = { ...statsFilter.attack, lte: maxAttack };
    if (minDefense !== undefined) statsFilter.defense = { gte: minDefense };
    if (maxDefense !== undefined)
      statsFilter.defense = { ...statsFilter.defense, lte: maxDefense };
    if (minSpeed !== undefined) statsFilter.speed = { gte: minSpeed };
    if (maxSpeed !== undefined) statsFilter.speed = { ...statsFilter.speed, lte: maxSpeed };

    if (Object.keys(statsFilter).length > 0) {
      where.stats = statsFilter;
    }

    const skip = (page - 1) * limit;

    const [pokemon, total] = await Promise.all([
      prisma.pokemon.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'asc' },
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
      }),
      prisma.pokemon.count({ where }),
    ]);

    const data = pokemon.map((p) => ({
      id: p.id,
      national_dex_number: p.nationalDexNumber,
      name: p.name,
      types: p.types.map((t) => t.type.name),
      sprite_url: p.spriteUrl || '',
      stat_total: p.stats?.total || 0,
    }));

    let filtersApplied = 0;
    if (types) filtersApplied++;
    if (abilities) filtersApplied++;
    if (minHp || maxHp) filtersApplied++;
    if (minAttack || maxAttack) filtersApplied++;
    if (minDefense || maxDefense) filtersApplied++;
    if (minSpeed || maxSpeed) filtersApplied++;

    const meta = {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      has_next: page * limit < total,
      has_prev: page > 1,
      query: q,
      filters_applied: filtersApplied,
    };

    // Cache for 5 minutes
    await setCachedData(cacheKey, { data, meta }, 300);

    return apiSuccess(data, meta);
  } catch (error) {
    console.error('Error searching pokemon:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to search pokemon',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
