import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Pokemon } from './pokemon.entity';
import { Ability } from './ability.entity';

@Entity('pokemon_abilities')
export class PokemonAbility {
  @PrimaryColumn({ type: 'smallint' })
  pokemon_id: number;

  @PrimaryColumn({ type: 'smallint' })
  slot: number;

  @Column({ type: 'smallint' })
  ability_id: number;

  @Column({ type: 'boolean', default: false })
  is_hidden: boolean;

  @ManyToOne(() => Pokemon, (pokemon) => pokemon.pokemon_abilities)
  @JoinColumn({ name: 'pokemon_id' })
  pokemon: Pokemon;

  @ManyToOne(() => Ability)
  @JoinColumn({ name: 'ability_id' })
  ability: Ability;
}
