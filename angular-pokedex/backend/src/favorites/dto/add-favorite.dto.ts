import { IsOptional, IsString, MaxLength } from 'class-validator';

export class AddFavoriteDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
