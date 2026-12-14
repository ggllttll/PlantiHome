import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';

@Entity('bitacora_acceso')
export class AccessLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_usuario', nullable: true })
  idUsuario: number | null;

  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario | null;

  @Column({ length: 60 })
  ip: string;

  @Column({ length: 30 })
  evento: string;

  @Column({ length: 30, nullable: true })
  navegador: string | null;

  @Column({ type: 'text', nullable: true })
  userAgent: string | null;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fechaHora: Date;
}
