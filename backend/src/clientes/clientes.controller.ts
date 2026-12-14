import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UpdateClienteDto } from './dto/update-cliente.dto.js';
import { Repository } from 'typeorm';
import { Cliente } from './entities/cliente.entity.js';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
@ApiTags('Clientes')
@ApiBearerAuth()
@Controller('clientes')
export class ClientesController {
  constructor(@InjectRepository(Cliente) private repo: Repository<Cliente>) {}
  @Get() @UseGuards(AuthGuard, RolesGuard) @Roles('admin') async listar() {
    const rows = await this.repo.find({
      relations: { usuario: true },
      order: { id: 'DESC' },
    });
    return rows.map((c) => ({
      id: c.id,
      idUsuario: c.idUsuario,
      telefono: c.telefono,
      direccion: c.direccion,
      usuario: c.usuario
        ? {
            id: c.usuario.id,
            nombre: c.usuario.nombre,
            apellidos: c.usuario.apellidos,
            correo: c.usuario.correo,
          }
        : undefined,
    }));
  }
  @Get('me') @UseGuards(AuthGuard) me(@Req() req: any) {
    return this.repo.findOne({
      where: { idUsuario: Number(req.user.sub) },
      relations: { usuario: true },
    });
  }
  @Patch('me') @UseGuards(AuthGuard) async actualizar(
    @Req() req: any,
    @Body() dto: UpdateClienteDto,
  ) {
    let c = await this.repo.findOneBy({ idUsuario: Number(req.user.sub) });
    if (!c)
      return this.repo.save(
        this.repo.create({ idUsuario: Number(req.user.sub), ...dto }),
      );
    Object.assign(c, dto);
    return this.repo.save(c);
  }
}
