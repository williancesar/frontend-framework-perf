import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Pokemon } from './entities/pokemon.entity';
import { PokemonListDto } from './dto/pokemon-list.dto';

@Injectable()
export class PokemonService {
  constructor(
    @InjectRepository(Pokemon)
    private pokemonRepository: Repository<Pokemon>,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  ) {}

  async findAll(dto: PokemonListDto) {
    const cacheKey = `pokemon:list:${JSON.stringify(dto)}`;

    // Check cache
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      return cached;
    }

    const {
      page = 1,
      limit = 20,
      type,
      search,
      minStatTotal,
      maxStatTotal,
      isLegendary,
      isMythical,
      sortBy = 'id',
      sortOrder = 'asc',
    } = dto;

    const offset = (page - 1) * limit;

    // Build query using QueryBuilder for complex filtering
    let query = this.pokemonRepository
      .createQueryBuilder('pokemon')
      .leftJoinAndSelect('pokemon.stats', 'stats')
      .leftJoinAndSelect('pokemon.pokemon_types', 'pokemon_types')
      .leftJoinAndSelect('pokemon_types.type', 'type');

    // Apply filters
    if (search) {
      query = query.andWhere('LOWER(pokemon.name) LIKE LOWER(:search)', {
        search: `%${search}%`,
      });
    }

    if (type) {
      query = query.andWhere('type.name = :type', { type });
    }

    if (minStatTotal !== undefined) {
      query = query.andWhere('stats.total >= :minStatTotal', { minStatTotal });
    }

    if (maxStatTotal !== undefined) {
      query = query.andWhere('stats.total <= :maxStatTotal', { maxStatTotal });
    }

    if (isLegendary !== undefined) {
      query = query.andWhere('pokemon.is_legendary = :isLegendary', {
        isLegendary,
      });
    }

    if (isMythical !== undefined) {
      query = query.andWhere('pokemon.is_mythical = :isMythical', {
        isMythical,
      });
    }

    // Apply sorting
    const sortColumn =
      sortBy === 'statTotal' ? 'stats.total' : `pokemon.${sortBy}`;
    query = query.orderBy(sortColumn, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    // Get total count
    const total = await query.getCount();

    // Apply pagination
    query = query.skip(offset).take(limit);

    // Execute query
    const pokemon = await query.getMany();

    // Transform data to match API response
    const data = pokemon.map((p) => ({
      id: p.id,
      national_dex_number: p.national_dex_number,
      name: p.name,
      types: p.pokemon_types.map((pt) => pt.type.name),
      sprite_url: p.sprite_url,
      stat_total: p.stats?.total || 0,
    }));

    const response = {
      data,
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
    if (cached) {
      return { data: cached };
    }

    const pokemon = await this.pokemonRepository
      .createQueryBuilder('pokemon')
      .leftJoinAndSelect('pokemon.stats', 'stats')
      .leftJoinAndSelect('pokemon.pokemon_types', 'pokemon_types')
      .leftJoinAndSelect('pokemon_types.type', 'type')
      .leftJoinAndSelect('pokemon.pokemon_abilities', 'pokemon_abilities')
      .leftJoinAndSelect('pokemon_abilities.ability', 'ability')
      .where('pokemon.id = :id', { id })
      .getOne();

    if (!pokemon) {
      throw new NotFoundException(`Pokémon with ID ${id} not found`);
    }

    // Transform data
    const data = {
      id: pokemon.id,
      national_dex_number: pokemon.national_dex_number,
      name: pokemon.name,
      height: pokemon.height,
      weight: pokemon.weight,
      base_experience: pokemon.base_experience,
      sprite_url: pokemon.sprite_url,
      sprite_shiny_url: pokemon.sprite_shiny_url,
      artwork_url: pokemon.artwork_url,
      description: pokemon.description,
      species: pokemon.species,
      is_legendary: pokemon.is_legendary,
      is_mythical: pokemon.is_mythical,
      types: pokemon.pokemon_types
        .sort((a, b) => a.slot - b.slot)
        .map((pt) => ({
          id: pt.type.id,
          name: pt.type.name,
          color_hex: pt.type.color_hex,
        })),
      abilities: pokemon.pokemon_abilities
        .filter((pa) => !pa.is_hidden)
        .sort((a, b) => a.slot - b.slot)
        .map((pa) => ({
          name: pa.ability.name,
          description: pa.ability.description,
          is_hidden: pa.is_hidden,
        })),
      stats: pokemon.stats
        ? {
            hp: pokemon.stats.hp,
            attack: pokemon.stats.attack,
            defense: pokemon.stats.defense,
            special_attack: pokemon.stats.special_attack,
            special_defense: pokemon.stats.special_defense,
            speed: pokemon.stats.speed,
            total: pokemon.stats.total,
          }
        : null,
      metadata: pokemon.metadata,
    };

    // Cache for 1 hour
    await this.cacheManager.set(cacheKey, data, 3600000);

    return { data };
  }
}
