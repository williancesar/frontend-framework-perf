import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  UsePipes,
} from '@nestjs/common';
import { PokemonService } from './pokemon.service';
import { PokemonListDto } from './dto/pokemon-list.dto';
import { ValidationPipe } from '../common/pipes/validation.pipe';

@Controller('api/pokemon')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Get()
  @UsePipes(new ValidationPipe())
  async findAll(@Query() query: PokemonListDto) {
    return this.pokemonService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pokemonService.findOne(id);
  }
}
