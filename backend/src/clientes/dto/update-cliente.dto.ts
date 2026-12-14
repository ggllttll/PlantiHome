import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateClienteDto {
  @IsOptional() @IsString() @MaxLength(20) telefono?: string;
  @IsOptional() @IsString() @MaxLength(200) direccion?: string;
}
