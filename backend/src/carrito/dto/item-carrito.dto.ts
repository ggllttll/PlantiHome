import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class ItemCarritoDto {
  @Type(() => Number) @IsInt() plantaId: number;
  @Type(() => Number) @IsInt() @Min(1) cantidad: number;
}
