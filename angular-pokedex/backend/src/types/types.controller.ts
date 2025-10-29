import { Controller, Get } from '@nestjs/common';
import { TypesService } from './types.service';

@Controller('api/types')
export class TypesController {
  constructor(private readonly typesService: TypesService) {}

  @Get()
  async findAll() {
    return this.typesService.findAll();
  }
}
