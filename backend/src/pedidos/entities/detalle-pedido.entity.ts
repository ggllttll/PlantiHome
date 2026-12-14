import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Pedido } from './pedido.entity.js';
import { Planta } from '../../plantas/entities/planta.entity.js';

@Entity('detalle_pedido')
export class DetallePedido {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_pedido' })
  idPedido: number;

  @ManyToOne(() => Pedido, (p) => p.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_pedido' })
  pedido: Relation<Pedido>;

  @Column({ name: 'id_planta' })
  idPlanta: number;

  @ManyToOne(() => Planta, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_planta' })
  planta: Relation<Planta>;

  @Column()
  cantidad: number;

  @Column('double precision')
  precioUnitario: number;

  @Column('double precision')
  subtotal: number;
}


/*import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Pedido } from './pedido.entity.js';
import { Planta } from '../../plantas/entities/planta.entity.js';
@Entity('detalle_pedido')
export class DetallePedido {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_pedido' }) idPedido: number;
 @ManyToOne(() => Pedido, p => p.detalles, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_pedido' }) pedido: Pedido;
 @Column({ name: 'id_planta' }) idPlanta: number;
 @ManyToOne(() => Planta, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'id_planta' }) planta: Planta;
 @Column() cantidad: number;
 @Column('double precision') precioUnitario: number;
 @Column('double precision') subtotal: number;
}*/
