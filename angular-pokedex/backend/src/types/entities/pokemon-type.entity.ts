import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Pokemon } from '../../pokemon/entities/pokemon.entity';
import { Type } from './type.entity';

@Entity('pokemon_types')
export class PokemonType {
  @PrimaryColumn({ type: 'smallint' })
  pokemon_id: number;

  @PrimaryColumn({ type: 'smallint' })
  slot: number;

  @Column({ type: 'smallint' })
  type_id: number;

  @ManyToOne(() => Pokemon, (pokemon) => pokemon.pokemon_types)
  @JoinColumn({ name: 'pokemon_id' })
  pokemon: Pokemon;

  @ManyToOne(() => Type, (type) => type.pokemon_types)
  @JoinColumn({ name: 'type_id' })
  type: Type;
}
