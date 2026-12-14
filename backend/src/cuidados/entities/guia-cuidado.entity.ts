import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Planta } from '../../plantas/entities/planta.entity.js';

@Entity('guia_cuidado')
export class GuiaCuidado {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_planta', unique: true })
  idPlanta: number;

  @OneToOne(() => Planta, (p) => p.guiaCuidado, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_planta' })
  planta: Relation<Planta>;

  @Column({ type: 'text', nullable: true })
  riego: string | null;

  @Column({ type: 'text', nullable: true })
  iluminacion: string | null;

  @Column({ type: 'text', nullable: true })
  ubicacion: string | null;

  @Column({ type: 'text', nullable: true })
  frecuencia: string | null;

  @Column({ type: 'text', nullable: true })
  recomendaciones: string | null;
}

/*import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Planta } from '../../plantas/entities/planta.entity.js';
@Entity('guia_cuidado')
export class GuiaCuidado {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_planta', unique: true }) idPlanta: number;
 @OneToOne(() => Planta, p => p.guiaCuidado, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_planta' }) planta: Planta;
 @Column({ type: 'text', nullable: true }) riego: string | null;
 @Column({ type: 'text', nullable: true }) iluminacion: string | null;
 @Column({ type: 'text', nullable: true }) ubicacion: string | null;
 @Column({ type: 'text', nullable: true }) frecuencia: string | null;
 @Column({ type: 'text', nullable: true }) recomendaciones: string | null;
}*/
