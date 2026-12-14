import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Planta } from '../plantas/entities/planta.entity.js';
import { Pedido } from '../pedidos/entities/pedido.entity.js';
import { Inventario } from '../inventario/entities/inventario.entity.js';
import { ReportesController } from './reportes.controller.js';
import { ReportesService } from './reportes.service.js';
@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Planta, Pedido, Inventario])],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
