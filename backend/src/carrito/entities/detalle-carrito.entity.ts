/*import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Carrito } from './carrito.entity.js';
import { Planta } from '../../plantas/entities/planta.entity.js';
@Entity('detalle_carrito')
export class DetalleCarrito {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_carrito' }) idCarrito: number;
 @ManyToOne(() => Carrito, c => c.detalles, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_carrito' }) carrito: Carrito;
 @Column({ name: 'id_planta' }) idPlanta: number;
 @ManyToOne(() => Planta, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'id_planta' }) planta: Planta;
 @Column() cantidad: number;
}*/
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Carrito } from './carrito.entity.js';
import { Planta } from '../../plantas/entities/planta.entity.js';

@Entity('detalle_carrito')
export class DetalleCarrito {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_carrito' })
  idCarrito: number;

  @ManyToOne(() => Carrito, (c) => c.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_carrito' })
  carrito: Relation<Carrito>;

  @Column({ name: 'id_planta' })
  idPlanta: number;

  @ManyToOne(() => Planta, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_planta' })
  planta: Relation<Planta>;

  @Column()
  cantidad: number;
}

