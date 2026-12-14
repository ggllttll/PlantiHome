import { Column,  Entity,  JoinColumn,  ManyToOne,  PrimaryGeneratedColumn,} from 'typeorm';
import { Planta } from '../../plantas/entities/planta.entity.js';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
@Entity('movimiento_inventario')
export class MovimientoInventario {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'id_planta' }) idPlanta: number;
  @ManyToOne(() => Planta, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_planta' })
  planta: Planta;
  @Column({ name: 'id_usuario', nullable: true }) idUsuario: number | null;
  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario | null;
  @Column({ length: 20 }) tipoMovimiento: string;
  @Column() cantidad: number;
  @Column({ type: 'text', nullable: true }) motivo: string | null;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha: Date;
}
