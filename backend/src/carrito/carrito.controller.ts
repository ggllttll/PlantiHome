import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ItemCarritoDto } from './dto/item-carrito.dto.js';
import { Repository } from 'typeorm';
import { Carrito } from './entities/carrito.entity.js';
import { DetalleCarrito } from './entities/detalle-carrito.entity.js';
import { AuthGuard } from '../common/auth.guard.js';
import { Planta } from '../plantas/entities/planta.entity.js';
@ApiTags('Carrito')
@ApiBearerAuth()
@Controller('carritos')
@UseGuards(AuthGuard)
export class CarritoController {
  constructor(
    @InjectRepository(Carrito) private repo: Repository<Carrito>,
    @InjectRepository(DetalleCarrito)
    private detalles: Repository<DetalleCarrito>,
    @InjectRepository(Planta) private plantas: Repository<Planta>,
  ) {}
  private async getClienteId(req: any) {
    const id = Number(req.user.clienteId);
    if (!id)
      throw new BadRequestException('El usuario no tiene un perfil de cliente');
    return id;
  }
  @Get() async obtener(req: any) {
    const clienteId = await this.getClienteId(req);
    return this.repo.findOne({
      where: { idCliente: clienteId },
      relations: { detalles: { planta: true } },
    });
  }
  @Post('items') async agregar(req: any, @Body() dto: ItemCarritoDto) {
    const clienteId = await this.getClienteId(req);
    const p = await this.plantas.findOne({
      where: { id: dto.plantaId, activo: true },
      relations: { inventario: true },
    });
    if (!p) throw new BadRequestException('Planta no disponible');
    if (!p.inventario || p.inventario.cantidadDisponible < dto.cantidad)
      throw new BadRequestException('Stock insuficiente');
    let c = await this.repo.findOneBy({ idCliente: clienteId });
    if (!c)
      c = await this.repo.save(this.repo.create({ idCliente: clienteId }));
    let d = await this.detalles.findOneBy({ idCarrito: c.id, idPlanta: p.id });
    if (d) d.cantidad += dto.cantidad;
    else
      d = this.detalles.create({
        idCarrito: c.id,
        idPlanta: p.id,
        cantidad: dto.cantidad,
      });
    return this.detalles.save(d);
  }
  @Patch('items/:id') async actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
    @Body() dto: ItemCarritoDto,
  ) {
    const clienteId = await this.getClienteId(req);
    const d = await this.detalles.findOne({
      where: { id },
      relations: { carrito: true },
    });
    if (!d || d.carrito.idCliente !== clienteId)
      throw new BadRequestException('Detalle no encontrado');
    const p = await this.plantas.findOne({
      where: { id: d.idPlanta, activo: true },
      relations: { inventario: true },
    });
    if (!p || !p.inventario || p.inventario.cantidadDisponible < dto.cantidad)
      throw new BadRequestException('Stock insuficiente');
    d.cantidad = dto.cantidad;
    return this.detalles.save(d);
  }
  @Delete('items/:id') async eliminar(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    const clienteId = await this.getClienteId(req);
    const d = await this.detalles.findOne({
      where: { id },
      relations: { carrito: true },
    });
    if (!d || d.carrito.idCliente !== clienteId)
      throw new BadRequestException('Detalle no encontrado');
    await this.detalles.remove(d);
    return { mensaje: 'Producto eliminado del carrito' };
  }
  @Delete() async vaciar(@Req() req: any) {
    const clienteId = await this.getClienteId(req);
    const c = await this.repo.findOneBy({ idCliente: clienteId });
    if (c) await this.detalles.delete({ idCarrito: c.id });
    return { mensaje: 'Carrito vacío' };
  }
}
