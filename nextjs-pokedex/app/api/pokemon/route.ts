import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCachedData, setCachedData, CacheKeys } from '@/lib/redis';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    // Parse query parameters
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const type = searchParams.get('type') || undefined;
    const search = searchParams.get('search') || undefined;
    const minStatTotal = searchParams.get('minStatTotal')
      ? parseInt(searchParams.get('minStatTotal')!)
      : undefined;
    const maxStatTotal = searchParams.get('maxStatTotal')
      ? parseInt(searchParams.get('maxStatTotal')!)
      : undefined;
    const isLegendary = searchParams.get('isLegendary')
      ? searchParams.get('isLegendary') === 'true'
      : undefined;
    const isMythical = searchParams.get('isMythical')
      ? searchParams.get('isMythical') === 'true'
      : undefined;
    const sortBy = (searchParams.get('sortBy') || 'id') as
      | 'id'
      | 'name'
      | 'statTotal';
    const sortOrder = (searchParams.get('sortOrder') || 'asc') as 'asc' | 'desc';

    // Build cache key
    const cacheKey = CacheKeys.pokemonList({
      page,
      limit,
      type,
      search,
      minStatTotal,
      maxStatTotal,
      isLegendary,
      isMythical,
      sortBy,
      sortOrder,
    });

    // Check cache
    const cached = await getCachedData(cacheKey);
    if (cached) {
      return apiSuccess(cached.data, cached.meta);
    }

    // Build query
    const where: any = {};

    if (type) {
      where.types = {
        some: {
          type: {
            name: {
              equals: type,
              mode: 'insensitive',
            },
          },
        },
      };
    }

    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (isLegendary !== undefined) {
      where.isLegendary = isLegendary;
    }

    if (isMythical !== undefined) {
      where.isMythical = isMythical;
    }

    if (minStatTotal !== undefined || maxStatTotal !== undefined) {
      where.stats = {};
      if (minStatTotal !== undefined) {
        where.stats.total = { gte: minStatTotal };
      }
      if (maxStatTotal !== undefined) {
        where.stats.total = {
          ...where.stats.total,
          lte: maxStatTotal,
        };
      }
    }

    // Determine orderBy
    const orderBy: any = {};
    if (sortBy === 'statTotal') {
      orderBy.stats = { total: sortOrder };
    } else {
      orderBy[sortBy] = sortOrder;
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;

    const [pokemon, total] = await Promise.all([
      prisma.pokemon.findMany({
        where,
        skip,
        take: limit,
        orderBy,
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

    // Transform data to match API spec
    const data = pokemon.map((p) => ({
      id: p.id,
      national_dex_number: p.nationalDexNumber,
      name: p.name,
      types: p.types.map((t) => t.type.name),
      sprite_url: p.spriteUrl || '',
      stat_total: p.stats?.total || 0,
    }));

    const meta = {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      has_next: page * limit < total,
      has_prev: page > 1,
    };

    // Cache result for 5 minutes
    await setCachedData(cacheKey, { data, meta }, 300);

    return apiSuccess(data, meta);
  } catch (error) {
    console.error('Error listing pokemon:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to fetch pokemon list',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
