import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
  UsePipes,
} from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { AddFavoriteDto } from './dto/add-favorite.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ValidationPipe } from '../common/pipes/validation.pipe';

@Controller('api/favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  async findAll(@CurrentUser('sub') userId: string) {
    return this.favoritesService.findAll(userId);
  }

  @Post(':pokemonId')
  @UsePipes(new ValidationPipe())
  async addFavorite(
    @CurrentUser('sub') userId: string,
    @Param('pokemonId', ParseIntPipe) pokemonId: number,
    @Body() addFavoriteDto: AddFavoriteDto,
  ) {
    return this.favoritesService.addFavorite(userId, pokemonId, addFavoriteDto);
  }

  @Delete(':pokemonId')
  async removeFavorite(
    @CurrentUser('sub') userId: string,
    @Param('pokemonId', ParseIntPipe) pokemonId: number,
  ) {
    return this.favoritesService.removeFavorite(userId, pokemonId);
  }
}
