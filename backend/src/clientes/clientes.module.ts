import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cliente } from './entities/cliente.entity.js';
import { ClientesController } from './clientes.controller.js';
@Module({
  imports: [TypeOrmModule.forFeature([Cliente])],
  controllers: [ClientesController],
  exports: [TypeOrmModule],
})
export class ClientesModule {}
