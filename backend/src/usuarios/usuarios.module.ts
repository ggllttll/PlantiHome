import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from './entities/usuario.entity.js';
import { Rol } from '../roles/entities/rol.entity.js';
import { UsuariosController } from './usuarios.controller.js';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Usuario, Rol])],
  controllers: [UsuariosController],
})
export class UsuariosModule {}
