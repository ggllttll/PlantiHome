import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecuperacionContrasena } from './entities/recuperacion.entity.js';
@Module({
  imports: [TypeOrmModule.forFeature([RecuperacionContrasena])],
  exports: [TypeOrmModule],
})
export class RecuperacionModule {}
