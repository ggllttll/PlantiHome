import { Column, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity.js';
import { DetalleCarrito } from './detalle-carrito.entity.js';

@Entity('carritos')
export class Carrito {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_cliente', unique: true })
  idCliente: number;

  @OneToOne(() => Cliente, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_cliente' })
  cliente: Relation<Cliente>;

  @Column({ length: 20, default: 'ACTIVO' })
  estado: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fechaCreacion: Date;

  @OneToMany(() => DetalleCarrito, (d) => d.carrito, { cascade: true })
  detalles: Relation<DetalleCarrito[]>;
}

/*import { Column, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity.js';
import { DetalleCarrito } from './detalle-carrito.entity.js';
@Entity('carritos')
export class Carrito {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_cliente', unique: true }) idCliente: number;
 @OneToOne(() => Cliente, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_cliente' }) cliente: Cliente;
 @Column({ length: 20, default: 'ACTIVO' }) estado: string;
 @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) fechaCreacion: Date;
 @OneToMany(() => DetalleCarrito, d => d.carrito, { cascade: true }) detalles: DetalleCarrito[];
}
*/