import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreatePedidoDto } from './dto/create-pedido.dto.js';
import { EstadoPedidoDto } from './dto/estado-pedido.dto.js';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { PedidosService } from './pedidos.service.js';
@ApiTags('Pedidos')
@Controller('pedidos')
export class PedidosController {
  constructor(private service: PedidosService) {}
  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'vendedor')
  listar() {
    return this.service.listar();
  }
  @Get('mis-pedidos') @UseGuards(AuthGuard) misPedidos(@Req() req: any) {
    return this.service.misPedidos(Number(req.user.clienteId));
  }
  @Post()
  @UseGuards(AuthGuard)
  crear(@Body() dto: CreatePedidoDto, @Req() req: any) {
    const clienteId = Number(req.user.clienteId);
    if (!clienteId) {
      throw new ForbiddenException('Solo una cuenta de cliente puede realizar pedidos.');
    }
    return this.service.crear({ ...dto, clienteId });
  }

  @Patch(':id/cancelar')
  @UseGuards(AuthGuard)
  cancelar(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    return this.service.cancelarPorCliente(id, Number(req.user.clienteId));
  }
  @Patch(':id/estado')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin', 'vendedor')
  estado(@Param('id', ParseIntPipe) id: number, @Body() dto: EstadoPedidoDto) {
    return this.service.estado(id, dto.estado);
  }
}
