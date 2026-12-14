import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type as TransformType } from 'class-transformer';
import { ItemPedidoDto } from './item-pedido.dto.js';

export class CreatePedidoDto {
  @Type(() => Number) @IsInt() clienteId: number;
  @IsArray() @ValidateNested({ each: true }) @TransformType(() => ItemPedidoDto) items: ItemPedidoDto[];
  @IsOptional() @IsString() direccionEntrega?: string;
}
