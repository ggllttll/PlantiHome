import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GuiaCuidado } from './entities/guia-cuidado.entity.js';
import { CuidadosController } from './cuidados.controller.js';
@Module({
  imports: [TypeOrmModule.forFeature([GuiaCuidado])],
  controllers: [CuidadosController],
})
export class CuidadosModule {}
