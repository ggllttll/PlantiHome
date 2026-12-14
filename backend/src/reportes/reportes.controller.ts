import { Controller, Get, Param, ParseIntPipe, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import type { Response } from 'express';
import { ReportesService } from './reportes.service.js';
@ApiTags('Reportes PDF')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
@Controller('reportes')
export class ReportesController {
  constructor(private service: ReportesService) {}
  @Get('ventas.pdf') async ventas(@Res() res: Response) {
    const b = await this.service.ventasPdf();
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="reporte-pedidos.pdf"',
    });
    res.end(b);
  }
  @Get('pedido/:id.pdf') async pedido(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const b = await this.service.pedidoPdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="pedido-${id}.pdf"`,
    });
    res.end(b);
  }
  @Get('inventario.pdf') async inventario(@Res() res: Response) {
    const b = await this.service.inventarioPdf();
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="reporte-inventario.pdf"',
    });
    res.end(b);
  }
}
