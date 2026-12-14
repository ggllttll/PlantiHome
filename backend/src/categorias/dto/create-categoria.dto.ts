import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateCategoriaDto {
  @IsString() @IsNotEmpty() @MinLength(2) nombre: string;
  @IsOptional() @IsString() descripcion?: string;
}
