import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Pedido } from './entities/pedido.entity.js';
import { DetallePedido } from './entities/detalle-pedido.entity.js';
import { Planta } from '../plantas/entities/planta.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { Inventario } from '../inventario/entities/inventario.entity.js';
import { PedidosController } from './pedidos.controller.js';
import { PedidosService } from './pedidos.service.js';
@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      Pedido,
      DetallePedido,
      Planta,
      Cliente,
      Inventario,
    ]),
  ],
  controllers: [PedidosController],
  providers: [PedidosService],
  exports: [PedidosService],
})
export class PedidosModule {}
