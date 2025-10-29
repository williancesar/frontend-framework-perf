import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './entities/favorite.entity';
import { Pokemon } from '../pokemon/entities/pokemon.entity';
import { AddFavoriteDto } from './dto/add-favorite.dto';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private favoriteRepository: Repository<Favorite>,
    @InjectRepository(Pokemon)
    private pokemonRepository: Repository<Pokemon>,
  ) {}

  async findAll(userId: string) {
    const favorites = await this.favoriteRepository
      .createQueryBuilder('favorite')
      .leftJoinAndSelect('favorite.pokemon', 'pokemon')
      .leftJoinAndSelect('pokemon.pokemon_types', 'pokemon_types')
      .leftJoinAndSelect('pokemon_types.type', 'type')
      .leftJoinAndSelect('pokemon.stats', 'stats')
      .where('favorite.user_id = :userId', { userId })
      .orderBy('favorite.created_at', 'DESC')
      .getMany();

    const data = favorites.map((fav) => ({
      pokemon_id: fav.pokemon_id,
      pokemon: {
        id: fav.pokemon.id,
        national_dex_number: fav.pokemon.national_dex_number,
        name: fav.pokemon.name,
        types: fav.pokemon.pokemon_types.map((pt) => pt.type.name),
        sprite_url: fav.pokemon.sprite_url,
        stat_total: fav.pokemon.stats?.total || 0,
      },
      notes: fav.notes,
      created_at: fav.created_at,
    }));

    return { data };
  }

  async addFavorite(
    userId: string,
    pokemonId: number,
    addFavoriteDto: AddFavoriteDto,
  ) {
    // Check if Pokemon exists
    const pokemon = await this.pokemonRepository.findOne({
      where: { id: pokemonId },
    });
    if (!pokemon) {
      throw new NotFoundException('Pokémon not found');
    }

    // Check if already favorited
    const existing = await this.favoriteRepository.findOne({
      where: { user_id: userId, pokemon_id: pokemonId },
    });
    if (existing) {
      throw new ConflictException('Pokémon already in favorites');
    }

    // Create favorite
    const favorite = this.favoriteRepository.create({
      user_id: userId,
      pokemon_id: pokemonId,
      notes: addFavoriteDto.notes,
    });

    await this.favoriteRepository.save(favorite);

    // Fetch full favorite data
    const created = await this.favoriteRepository
      .createQueryBuilder('favorite')
      .leftJoinAndSelect('favorite.pokemon', 'pokemon')
      .leftJoinAndSelect('pokemon.pokemon_types', 'pokemon_types')
      .leftJoinAndSelect('pokemon_types.type', 'type')
      .leftJoinAndSelect('pokemon.stats', 'stats')
      .where('favorite.user_id = :userId', { userId })
      .andWhere('favorite.pokemon_id = :pokemonId', { pokemonId })
      .getOne();

    if (!created) {
      throw new NotFoundException('Failed to retrieve created favorite');
    }

    return {
      data: {
        pokemon_id: created.pokemon_id,
        pokemon: {
          id: created.pokemon.id,
          national_dex_number: created.pokemon.national_dex_number,
          name: created.pokemon.name,
          types: created.pokemon.pokemon_types.map((pt) => pt.type.name),
          sprite_url: created.pokemon.sprite_url,
          stat_total: created.pokemon.stats?.total || 0,
        },
        notes: created.notes,
        created_at: created.created_at,
      },
    };
  }

  async removeFavorite(userId: string, pokemonId: number) {
    const favorite = await this.favoriteRepository.findOne({
      where: { user_id: userId, pokemon_id: pokemonId },
    });

    if (!favorite) {
      throw new NotFoundException('Favorite not found');
    }

    await this.favoriteRepository.remove(favorite);

    return { data: { message: 'Pokémon removed from favorites' } };
  }
}
