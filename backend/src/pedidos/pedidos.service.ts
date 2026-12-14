import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Pedido } from './entities/pedido.entity.js';
import { DetallePedido } from './entities/detalle-pedido.entity.js';
import { Planta } from '../plantas/entities/planta.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { Inventario } from '../inventario/entities/inventario.entity.js';

@Injectable()
export class PedidosService {
  constructor(
    private ds: DataSource,
    @InjectRepository(Pedido) private repo: Repository<Pedido>,
    @InjectRepository(Cliente) private clientes: Repository<Cliente>,
    @InjectRepository(Planta) private plantas: Repository<Planta>,
    @InjectRepository(Inventario) private inventarios: Repository<Inventario>,
  ) {}

  async listar() {
    const rows = await this.repo.find({
      relations: { cliente: { usuario: true }, detalles: { planta: true } },
      order: { fechaPedido: 'DESC' },
    });
    return rows.map((p) => ({
      id: p.id,
      fechaPedido: p.fechaPedido,
      estado: p.estado,
      total: Number(p.total),
      direccionEntrega: p.direccionEntrega,
      cliente: p.cliente
        ? {
            id: p.cliente.id,
            usuario: p.cliente.usuario
              ? {
                  id: p.cliente.usuario.id,
                  nombre: p.cliente.usuario.nombre,
                  correo: p.cliente.usuario.correo,
                }
              : undefined,
          }
        : undefined,
      detalles: (p.detalles || []).map((d) => ({
        id: d.id,
        idPlanta: d.idPlanta,
        cantidad: d.cantidad,
        precioUnitario: Number(d.precioUnitario),
        subtotal: Number(d.subtotal),
        planta: d.planta
          ? {
              id: d.planta.id,
              nombre: d.planta.nombre,
              precio: Number(d.planta.precio),
            }
          : undefined,
      })),
    }));
  }

  async misPedidos(clienteId: number) {
    if (!clienteId)
      throw new NotFoundException('Perfil de cliente no encontrado');
    return this.repo.find({
      where: { idCliente: clienteId },
      relations: { detalles: { planta: true } },
      order: { fechaPedido: 'DESC' },
    });
  }

  async crear(dto: {
    clienteId: number;
    items: { plantaId: number; cantidad: number }[];
    direccionEntrega?: string;
  }) {
    if (!dto.items?.length) {
      throw new BadRequestException('El pedido no contiene productos');
    }

    const c = await this.clientes.findOneBy({ id: dto.clienteId });
    if (!c) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return this.ds.transaction(async (m) => {
      let total = 0;
      const detalles: DetallePedido[] = [];

      for (const item of dto.items) {
        const p = await m.findOne(Planta, {
          where: {
            id: item.plantaId,
            activo: true,
          },
          relations: {
            inventario: true,
          },
        });

        if (!p) {
          throw new NotFoundException('Planta no disponible');
        }

        const inv = await m.findOne(Inventario, {
          where: {
            idPlanta: p.id,
          },
        });

        if (!inv || inv.cantidadDisponible < item.cantidad) {
          throw new BadRequestException(`Stock insuficiente para ${p.nombre}`);
        }

        inv.cantidadDisponible -= item.cantidad;
        await m.save(inv);

        const sub = Number(p.precio) * item.cantidad;
        total += sub;

        detalles.push(
          m.create(DetallePedido, {
            idPlanta: p.id,
            cantidad: item.cantidad,
            precioUnitario: Number(p.precio),
            subtotal: sub,
          }),
        );
      }

      const pedido = m.create(Pedido, {
        idCliente: c.id,
        total,
        direccionEntrega: dto.direccionEntrega,
        detalles,
      });

      const saved = await m.save(pedido);
      return saved;
    });
  }

  private async devolverStock(manager: any, pedido: Pedido) {
    for (const detalle of pedido.detalles || []) {
      const inventario = await manager.findOne(Inventario, {
        where: { idPlanta: detalle.idPlanta },
      });
      if (inventario) {
        inventario.cantidadDisponible += Number(detalle.cantidad);
        await manager.save(inventario);
      }
    }
  }

  async estado(id: number, estado: string) {
    const permitidos = ['Pendiente', 'En preparación', 'Enviado', 'Entregado', 'Cancelado'];
    if (!permitidos.includes(estado)) {
      throw new BadRequestException('Estado de pedido inválido');
    }

    return this.ds.transaction(async (manager) => {
      const p = await manager.findOne(Pedido, {
        where: { id },
        relations: { detalles: true },
      });
      if (!p) throw new NotFoundException('Pedido no encontrado');
      if (p.estado === estado) return p;

      const transiciones: Record<string, string[]> = {
        'Pendiente': ['En preparación', 'Cancelado'],
        'En preparación': ['Enviado', 'Cancelado'],
        'Enviado': ['Entregado'],
        'Entregado': [],
        'Cancelado': [],
      };
      if (!transiciones[p.estado]?.includes(estado)) {
        throw new BadRequestException(
          `No se puede cambiar un pedido de "${p.estado}" a "${estado}".`,
        );
      }

      if (estado === 'Cancelado') await this.devolverStock(manager, p);
      p.estado = estado;
      return manager.save(p);
    });
  }

  async cancelarPorCliente(id: number, clienteId: number) {
    if (!clienteId) throw new ForbiddenException('Solo los clientes pueden cancelar pedidos.');
    return this.ds.transaction(async (manager) => {
      const p = await manager.findOne(Pedido, {
        where: { id },
        relations: { detalles: true },
      });
      if (!p || p.idCliente !== clienteId) {
        throw new NotFoundException('Pedido no encontrado');
      }
      if (p.estado !== 'Pendiente') {
        throw new BadRequestException(
          'Solo puedes cancelar pedidos que todavía están pendientes.',
        );
      }
      await this.devolverStock(manager, p);
      p.estado = 'Cancelado';
      return manager.save(p);
    });
  }
}

