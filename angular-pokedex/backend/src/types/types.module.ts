import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypesController } from './types.controller';
import { TypesService } from './types.service';
import { Type } from './entities/type.entity';
import { PokemonType } from './entities/pokemon-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Type, PokemonType])],
  controllers: [TypesController],
  providers: [TypesService],
  exports: [TypesService],
})
export class TypesModule {}
