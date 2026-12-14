import { IsString, IsIn } from 'class-validator';

export class EstadoPedidoDto {
  @IsString()
  @IsIn(['Pendiente', 'En preparación', 'Enviado', 'Entregado', 'Cancelado'])
  estado: string;
}
