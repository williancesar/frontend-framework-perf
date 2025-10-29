import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Pokemon } from './pokemon.entity';

@Entity('stats')
export class Stats {
  @PrimaryColumn({ type: 'smallint' })
  pokemon_id: number;

  @Column({ type: 'smallint' })
  hp: number;

  @Column({ type: 'smallint' })
  attack: number;

  @Column({ type: 'smallint' })
  defense: number;

  @Column({ type: 'smallint' })
  special_attack: number;

  @Column({ type: 'smallint' })
  special_defense: number;

  @Column({ type: 'smallint' })
  speed: number;

  @Column({ type: 'smallint' })
  total: number;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  @OneToOne(() => Pokemon, (pokemon) => pokemon.stats)
  @JoinColumn({ name: 'pokemon_id' })
  pokemon: Pokemon;
}
