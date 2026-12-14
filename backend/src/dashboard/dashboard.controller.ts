import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Repository } from 'typeorm';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { Planta } from '../plantas/entities/planta.entity.js';
import { Pedido } from '../pedidos/entities/pedido.entity.js';
import { Inventario } from '../inventario/entities/inventario.entity.js';
@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
export class DashboardController {
  constructor(
    @InjectRepository(Planta) private plantas: Repository<Planta>,
    @InjectRepository(Pedido) private pedidos: Repository<Pedido>,
    @InjectRepository(Inventario) private inventarios: Repository<Inventario>,
  ) {}
  @Get('resumen') async resumen() {
    const [plantas, pedidos, inventarios] = await Promise.all([
      this.plantas.find({
        where: { activo: true },
        relations: { categoria: true },
      }),
      this.pedidos.find(),
      this.inventarios.find(),
    ]);
    const totalVentas = pedidos
      .filter((p) => p.estado === 'Entregado')
      .reduce((s, p) => s + Number(p.total), 0);
    const porCategoria = Object.values(
      plantas.reduce(
        (a, p) => {
          const k = p.categoria?.nombre || 'Sin categoría';
          a[k] = a[k] || { categoria: k, cantidad: 0 };
          a[k].cantidad++;
          return a;
        },
        {} as Record<string, { categoria: string; cantidad: number }>,
      ),
    );
    return {
      plantasActivas: plantas.length,
      stockTotal: inventarios.reduce((s, i) => s + i.cantidadDisponible, 0),
      pedidos: pedidos.length,
      totalVentas,
      porCategoria,
      porEstado: ['Pendiente', 'En preparación', 'Entregado', 'Cancelado'].map(
        (estado) => ({
          estado,
          cantidad: pedidos.filter((p) => p.estado === estado).length,
        }),
      ),
    };
  }
}
