import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreatePlantaDto } from './create-planta.dto.js';

export class UpdatePlantaDto extends PartialType(CreatePlantaDto) {
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
