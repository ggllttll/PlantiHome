import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class MovimientoInventarioDto {
  @Type(() => Number) @IsInt() idPlanta: number;
  @IsString() tipoMovimiento: string;
  @Type(() => Number) @IsInt() @Min(1) cantidad: number;
  @IsOptional() @IsString() motivo?: string;
}
