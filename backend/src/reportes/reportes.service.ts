import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import PDFDocument from 'pdfkit';
import { Planta } from '../plantas/entities/planta.entity.js';
import { Pedido } from '../pedidos/entities/pedido.entity.js';
import { Inventario } from '../inventario/entities/inventario.entity.js';
@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Planta) private plantas: Repository<Planta>,
    @InjectRepository(Pedido) private pedidos: Repository<Pedido>,
    @InjectRepository(Inventario) private inventarios: Repository<Inventario>,
  ) {}
  private pdf(titulo: string, lineas: string[]) {
    const doc = new PDFDocument({ size: 'A4', margin: 45 });
    const chunks: Buffer[] = [];
    doc.on('data', (c) => chunks.push(c));
    const done = new Promise<Buffer>((r) =>
      doc.on('end', () => r(Buffer.concat(chunks))),
    );
    doc.fontSize(20).text('PlantiHome', { align: 'center' });
    doc.fontSize(15).text(titulo, { align: 'center' });
    doc.moveDown();
    doc
      .fontSize(9)
      .text(`Generado: ${new Date().toLocaleString('es-BO')}`, {
        align: 'right',
      });
    doc.moveDown();
    doc.fontSize(10);
    for (const l of lineas) doc.text(l);
    doc.end();
    return done;
  }
  async ventasPdf() {
    const rows = await this.pedidos.find({
      relations: { cliente: { usuario: true } },
      order: { fechaPedido: 'DESC' },
    });
    const lineas = rows.map(
      (p) =>
        `#${p.id} | Cliente: ${p.cliente?.usuario?.nombre || 'Sin nombre'} | Fecha: ${new Date(p.fechaPedido).toLocaleDateString('es-BO')} | Estado: ${p.estado} | Total: Bs ${Number(p.total).toFixed(2)}`,
    );
    lineas.push(
      '',
      `Total de pedidos: ${rows.length}`,
      `Total entregado: Bs ${rows
        .filter((p) => p.estado === 'Entregado')
        .reduce((s, p) => s + Number(p.total), 0)
        .toFixed(2)}`,
    );
    return this.pdf('Reporte de pedidos y ventas', lineas);
  }

  async pedidoPdf(id: number) {
    const p = await this.pedidos.findOne({
      where: { id },
      relations: { cliente: { usuario: true }, detalles: { planta: true } },
    });
    if (!p) throw new NotFoundException('Pedido no encontrado');
    const lineas = [
      `Pedido #${p.id}`,
      `Cliente: ${p.cliente?.usuario?.nombre || 'Sin nombre'}`,
      `Correo: ${p.cliente?.usuario?.correo || ''}`,
      `Fecha: ${new Date(p.fechaPedido).toLocaleString('es-BO')}`,
      `Estado: ${p.estado}`,
      `Dirección: ${p.direccionEntrega || 'No registrada'}`,
      '',
      'DETALLE DEL PEDIDO',
    ];
    for (const d of p.detalles || [])
      lineas.push(
        `${d.planta?.nombre || 'Planta'} | Cantidad: ${d.cantidad} | Precio unitario: Bs ${Number(d.precioUnitario).toFixed(2)} | Subtotal: Bs ${Number(d.subtotal).toFixed(2)}`,
      );
    lineas.push('', `TOTAL: Bs ${Number(p.total).toFixed(2)}`);
    return this.pdf(`Detalle del pedido #${p.id}`, lineas);
  }
  async inventarioPdf() {
    const rows = await this.inventarios.find({
      relations: { planta: true },
      order: { id: 'ASC' },
    });
    const lineas = rows.map(
      (i) =>
        `${i.planta?.nombre || 'Planta'} | Stock: ${i.cantidadDisponible} | Mínimo: ${i.stockMinimo} | Estado: ${i.cantidadDisponible < i.stockMinimo ? 'BAJO' : 'NORMAL'}`,
    );
    return this.pdf('Reporte de inventario', lineas);
  }
}
