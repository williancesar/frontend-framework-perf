import { prisma } from '@/lib/prisma';
import { getCachedData, setCachedData, CacheKeys } from '@/lib/redis';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cacheKey = CacheKeys.types();

    // Check cache
    const cached = await getCachedData(cacheKey);
    if (cached) {
      return apiSuccess(cached);
    }

    // Fetch all types
    const types = await prisma.type.findMany({
      orderBy: { id: 'asc' },
    });

    const data = types.map((t) => ({
      id: t.id,
      name: t.name,
      color_hex: t.colorHex,
    }));

    // Cache for 1 day (types rarely change)
    await setCachedData(cacheKey, data, 86400);

    return apiSuccess(data);
  } catch (error) {
    console.error('Error fetching types:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to fetch types',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
