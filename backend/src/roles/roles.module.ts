import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rol } from './entities/rol.entity.js';
import { Permiso } from './entities/permiso.entity.js';
import { RolPermiso } from './entities/rol-permiso.entity.js';
import { RolesController } from './roles.controller.js';
@Module({
  imports: [TypeOrmModule.forFeature([Rol, Permiso, RolPermiso])],
  controllers: [RolesController],
  exports: [TypeOrmModule],
})
export class RolesModule {}
