import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCachedData, setCachedData, CacheKeys } from '@/lib/redis';
import { apiSuccess, apiError } from '@/lib/api-response';
import { ErrorCode, HttpStatus } from '@/types/api-types';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pokemonId = parseInt(id);

    if (isNaN(pokemonId) || pokemonId < 1 || pokemonId > 151) {
      return apiError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid Pokemon ID. Must be between 1 and 151',
        HttpStatus.BAD_REQUEST
      );
    }

    // Check cache
    const cacheKey = CacheKeys.pokemonDetail(pokemonId);
    const cached = await getCachedData(cacheKey);
    if (cached) {
      return apiSuccess(cached);
    }

    // Fetch from database
    const pokemon = await prisma.pokemon.findUnique({
      where: { id: pokemonId },
      include: {
        types: {
          include: {
            type: true,
          },
          orderBy: {
            slot: 'asc',
          },
        },
        abilities: {
          include: {
            ability: true,
          },
          orderBy: {
            slot: 'asc',
          },
        },
        stats: true,
      },
    });

    if (!pokemon) {
      return apiError(
        ErrorCode.NOT_FOUND,
        `Pokemon with ID ${pokemonId} not found`,
        HttpStatus.NOT_FOUND
      );
    }

    // Transform to API response format
    const data = {
      id: pokemon.id,
      national_dex_number: pokemon.nationalDexNumber,
      name: pokemon.name,
      height: pokemon.height ? Number(pokemon.height) : 0,
      weight: pokemon.weight ? Number(pokemon.weight) : 0,
      base_experience: pokemon.baseExperience || 0,
      sprite_url: pokemon.spriteUrl || '',
      sprite_shiny_url: pokemon.spriteShinyUrl || '',
      artwork_url: pokemon.artworkUrl || '',
      description: pokemon.description || '',
      species: pokemon.species || '',
      is_legendary: pokemon.isLegendary,
      is_mythical: pokemon.isMythical,
      types: pokemon.types.map((t) => ({
        id: t.type.id,
        name: t.type.name,
        color_hex: t.type.colorHex,
      })),
      abilities: pokemon.abilities.map((a) => ({
        name: a.ability.name,
        description: a.ability.description || '',
        is_hidden: a.isHidden,
      })),
      stats: pokemon.stats
        ? {
            hp: pokemon.stats.hp,
            attack: pokemon.stats.attack,
            defense: pokemon.stats.defense,
            special_attack: pokemon.stats.specialAttack,
            special_defense: pokemon.stats.specialDefense,
            speed: pokemon.stats.speed,
            total: pokemon.stats.total,
          }
        : null,
      metadata: pokemon.metadata || {},
    };

    // Cache for 1 hour
    await setCachedData(cacheKey, data, 3600);

    return apiSuccess(data);
  } catch (error) {
    console.error('Error fetching pokemon:', error);
    return apiError(
      ErrorCode.INTERNAL_ERROR,
      'Failed to fetch pokemon details',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
