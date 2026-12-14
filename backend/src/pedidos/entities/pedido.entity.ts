import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity.js';
import { DetallePedido } from './detalle-pedido.entity.js';

@Entity('pedidos')
export class Pedido {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_cliente' })
  idCliente: number;

  @ManyToOne(() => Cliente, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_cliente' })
  cliente: Relation<Cliente>;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fechaPedido: Date;

  @Column({ length: 30, default: 'Pendiente' })
  estado: string;

  @Column('double precision', { default: 0 })
  total: number;

  @Column({ length: 200, nullable: true })
  direccionEntrega: string | null;

  @OneToMany(() => DetallePedido, (d) => d.pedido, { cascade: true })
  detalles: Relation<DetallePedido[]>;
}

/*import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity.js';
import { DetallePedido } from './detalle-pedido.entity.js';
@Entity('pedidos')
export class Pedido {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_cliente' }) idCliente: number;
 @ManyToOne(() => Cliente, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'id_cliente' }) cliente: Cliente;
 @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) fechaPedido: Date;
 @Column({ length: 30, default: 'Pendiente' }) estado: string;
 @Column('double precision', { default: 0 }) total: number;
 @Column({ length: 200, nullable: true }) direccionEntrega: string | null;
 @OneToMany(() => DetallePedido, d => d.pedido, { cascade: true }) detalles: DetallePedido[];
}*/
