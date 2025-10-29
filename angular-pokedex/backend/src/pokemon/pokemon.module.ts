import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PokemonController } from './pokemon.controller';
import { PokemonService } from './pokemon.service';
import { Pokemon } from './entities/pokemon.entity';
import { Stats } from './entities/stats.entity';
import { Ability } from './entities/ability.entity';
import { PokemonAbility } from './entities/pokemon-ability.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Pokemon, Stats, Ability, PokemonAbility])],
  controllers: [PokemonController],
  providers: [PokemonService],
  exports: [PokemonService],
})
export class PokemonModule {}
