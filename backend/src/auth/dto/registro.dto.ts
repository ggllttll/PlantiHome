import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class RegistroDto {
  @IsString() @MinLength(2) nombre: string;
  @IsString() @MinLength(2) apellidos: string;
  @IsString() @MinLength(3) username: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsOptional() @IsString() telefono?: string;
  @IsOptional() @IsString() direccion?: string;
}
