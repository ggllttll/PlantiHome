import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
  Req,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { MovimientoInventarioDto } from './dto/movimiento-inventario.dto.js';
import { Repository } from 'typeorm';
import { Inventario } from './entities/inventario.entity.js';
import { MovimientoInventario } from './entities/movimiento-inventario.entity.js';
import { AuthGuard } from '../common/auth.guard.js';
@ApiTags('Inventario')
@ApiBearerAuth()
@Controller('inventario')
export class InventarioController {
  constructor(
    @InjectRepository(Inventario) private inv: Repository<Inventario>,
    @InjectRepository(MovimientoInventario)
    private mov: Repository<MovimientoInventario>,
  ) {}
  @Get() listar() {
    return this.inv.find({
      relations: { planta: true },
      order: { id: 'DESC' },
    });
  }
  @Get('movimientos') @UseGuards(AuthGuard) movimientos() {
    return this.mov.find({
      relations: { planta: true, usuario: true },
      order: { fecha: 'DESC' },
    });
  }
  @Post('movimientos') @UseGuards(AuthGuard) async movimiento(
    @Body() dto: MovimientoInventarioDto,
    @Req() req: any,
  ) {
    const i = await this.inv.findOneBy({ idPlanta: dto.idPlanta });
    if (!i) throw new BadRequestException('Inventario no encontrado');
    const tipo = dto.tipoMovimiento.toUpperCase();
    if (!['ENTRADA', 'SALIDA'].includes(tipo))
      throw new BadRequestException('Tipo de movimiento inválido');
    const nuevo =
      i.cantidadDisponible +
      (tipo === 'ENTRADA' ? dto.cantidad : -dto.cantidad);
    if (nuevo < 0) throw new BadRequestException('Stock insuficiente');
    i.cantidadDisponible = nuevo;
    await this.inv.save(i);
    return this.mov.save(
      this.mov.create({
        idPlanta: dto.idPlanta,
        idUsuario: Number(req.user.sub),
        tipoMovimiento: tipo,
        cantidad: dto.cantidad,
        motivo: dto.motivo || null,
      }),
    );
  }
}
