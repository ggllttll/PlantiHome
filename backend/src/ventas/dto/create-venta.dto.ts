import { IsString, IsNotEmpty } from 'class-validator';

export class CreateVentaDto {
  @IsString() @IsNotEmpty() metodoPago: string;
}
