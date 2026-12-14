import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
@Entity('recuperacion_contrasena')
export class RecuperacionContrasena {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_usuario' }) idUsuario: number;
 @ManyToOne(() => Usuario, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_usuario' }) usuario: Usuario;
 @Column({ length: 64, unique: true }) tokenHash: string;
 @Column({ type: 'timestamp' }) fechaExpiracion: Date;
 @Column({ default: false }) utilizado: boolean;
}
