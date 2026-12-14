import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Venta } from './entities/venta.entity.js';
import { VentasController } from './ventas.controller.js';
import { Pedido } from '../pedidos/entities/pedido.entity.js';
@Module({
  imports: [TypeOrmModule.forFeature([Venta, Pedido])],
  controllers: [VentasController],
})
export class VentasModule {}
