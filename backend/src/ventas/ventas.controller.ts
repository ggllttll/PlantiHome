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
import { CreateVentaDto } from './dto/create-venta.dto.js';
import { Repository } from 'typeorm';
import { Venta } from './entities/venta.entity.js';
import { Pedido } from '../pedidos/entities/pedido.entity.js';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
@ApiTags('Ventas')
@ApiBearerAuth()
@Controller('ventas')
@UseGuards(AuthGuard)
export class VentasController {
  constructor(
    @InjectRepository(Venta) private repo: Repository<Venta>,
    @InjectRepository(Pedido) private pedidos: Repository<Pedido>,
  ) {}
  @Get() @UseGuards(RolesGuard) @Roles('admin', 'vendedor') listar() {
    return this.repo.find({
      relations: { pedido: true, usuario: true },
      order: { fechaVenta: 'DESC' },
    });
  }
  @Post('pedido/:id')
  @UseGuards(RolesGuard)
  @Roles('admin', 'vendedor')
  async registrar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateVentaDto,
    @Req() req: any,
  ) {
    const pedido = await this.pedidos.findOneBy({ id });
    if (!pedido) throw new BadRequestException('Pedido no encontrado');
    if (pedido.estado === 'Cancelado')
      throw new BadRequestException('No se puede vender un pedido cancelado');
    if (await this.repo.findOneBy({ idPedido: id }))
      throw new BadRequestException('El pedido ya tiene una venta');
    pedido.estado = 'Entregado';
    await this.pedidos.save(pedido);
    return this.repo.save(
      this.repo.create({
        idPedido: pedido.id,
        idUsuario: Number(req.user.sub),
        total: Number(pedido.total),
        metodoPago: dto.metodoPago,
      }),
    );
  }
}
