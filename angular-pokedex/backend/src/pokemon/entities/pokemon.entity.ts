import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { Stats } from './stats.entity';
import { PokemonType } from '../../types/entities/pokemon-type.entity';
import { PokemonAbility } from './pokemon-ability.entity';

@Entity('pokemon')
export class Pokemon {
  @PrimaryColumn({ type: 'smallint' })
  id: number;

  @Column({ type: 'smallint', unique: true })
  national_dex_number: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'decimal', precision: 4, scale: 1, nullable: true })
  height: number;

  @Column({ type: 'decimal', precision: 5, scale: 1, nullable: true })
  weight: number;

  @Column({ type: 'smallint', nullable: true })
  base_experience: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  sprite_url: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  sprite_shiny_url: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  artwork_url: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  species: string;

  @Column({ type: 'smallint', default: 1 })
  generation: number;

  @Column({ type: 'boolean', default: false })
  is_legendary: boolean;

  @Column({ type: 'boolean', default: false })
  is_mythical: boolean;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  @OneToOne(() => Stats, (stats) => stats.pokemon)
  stats: Stats;

  @OneToMany(() => PokemonType, (pokemonType) => pokemonType.pokemon)
  pokemon_types: PokemonType[];

  @OneToMany(() => PokemonAbility, (pokemonAbility) => pokemonAbility.pokemon)
  pokemon_abilities: PokemonAbility[];
}
