import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity.js';
import { Rol } from '../roles/entities/rol.entity.js';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { UpdateRolDto } from './dto/update-rol.dto.js';
@ApiTags('Usuarios')
@ApiBearerAuth()
@Controller('usuarios')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
export class UsuariosController {
  constructor(
    @InjectRepository(Usuario) private repo: Repository<Usuario>,
    @InjectRepository(Rol) private roles: Repository<Rol>,
  ) {}
  @Get() listar() {
    return this.repo.find({
      relations: { rol: true },
      select: {
        id: true,
        nombre: true,
        apellidos: true,
        username: true,
        correo: true,
        idRol: true,
        activo: true,
        intentosFallidos: true,
        bloqueadoHasta: true,
        fechaRegistro: true,
        rol: { id: true, nombre: true },
      },
      order: { id: 'DESC' },
    });
  }
  @Patch(':id/rol') async cambiarRol(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRolDto,
    @Req() req: any,
  ) {
    const rolAdmin = await this.roles.findOneBy({ nombre: 'admin' });
    if (id === Number(req.user.sub) && dto.idRol !== rolAdmin?.id)
      throw new BadRequestException(
        'No puedes quitarte el rol de administrador desde tu propia cuenta.',
      );
    const u = await this.repo.findOne({ where: { id } });
    if (!u) throw new BadRequestException('Usuario no encontrado');
    const r = await this.roles.findOneBy({ id: dto.idRol });
    if (!r) throw new BadRequestException('Rol no encontrado');
    u.idRol = r.id;
    u.rol = r;
    await this.repo.save(u);
    const actualizado = await this.repo.findOne({
      where: { id },
      relations: { rol: true },
    });
    return {
      id: actualizado!.id,
      nombre: actualizado!.nombre,
      apellidos: actualizado!.apellidos,
      username: actualizado!.username,
      correo: actualizado!.correo,
      idRol: actualizado!.idRol,
      activo: actualizado!.activo,
      rol: { id: r.id, nombre: r.nombre },
    };
  }
}
