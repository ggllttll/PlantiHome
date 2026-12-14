import { IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePlantaDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  categoriaId: number;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombre: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  precio: number;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsString()
  @MinLength(3)
  descripcion: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stock: number;

  @IsOptional() @IsString() riego?: string;
  @IsOptional() @IsString() iluminacion?: string;
  @IsOptional() @IsString() ubicacion?: string;
  @IsOptional() @IsString() frecuencia?: string;
  @IsOptional() @IsString() recomendaciones?: string;
}
