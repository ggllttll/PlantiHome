import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inventario } from './entities/inventario.entity.js';
import { MovimientoInventario } from './entities/movimiento-inventario.entity.js';
import { InventarioController } from './inventario.controller.js';
@Module({
  imports: [TypeOrmModule.forFeature([Inventario, MovimientoInventario])],
  controllers: [InventarioController],
})
export class InventarioModule {}
