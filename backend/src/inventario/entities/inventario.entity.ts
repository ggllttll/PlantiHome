import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Planta } from '../../plantas/entities/planta.entity.js';

@Entity('inventario')
export class Inventario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_planta', unique: true })
  idPlanta: number;

  @OneToOne(() => Planta, (p) => p.inventario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_planta' })
  planta: Relation<Planta>;

  @Column({ default: 0 })
  cantidadDisponible: number;

  @Column({ default: 5 })
  stockMinimo: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fechaActualizacion: Date;
}

/*import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Planta } from '../../plantas/entities/planta.entity.js';
@Entity('inventario')
export class Inventario {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_planta', unique: true }) idPlanta: number;
 @OneToOne(() => Planta, p => p.inventario, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_planta' }) planta: Planta;
 @Column({ default: 0 }) cantidadDisponible: number;
 @Column({ default: 5 }) stockMinimo: number;
 @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) fechaActualizacion: Date;
}
*/