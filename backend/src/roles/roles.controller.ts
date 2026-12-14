import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Repository } from 'typeorm';
import { Rol } from './entities/rol.entity.js';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
export class RolesController {
  constructor(@InjectRepository(Rol) private repo: Repository<Rol>) {}
  @Get() listar() {
    return this.repo.find({
      select: { id: true, nombre: true, descripcion: true },
      order: { id: 'ASC' },
    });
  }
}
