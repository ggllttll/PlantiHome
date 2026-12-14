import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';

@Entity('clientes')
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_usuario', unique: true })
  idUsuario: number;

  @OneToOne(() => Usuario, (u) => u.cliente, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Relation<Usuario>;

  @Column({ length: 20, nullable: true })
  telefono: string | null;

  @Column({ length: 200, nullable: true })
  direccion: string | null;
}

/*import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
@Entity('clientes')
export class Cliente {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_usuario', unique: true }) idUsuario: number;
 @OneToOne(() => Usuario, u => u.cliente, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_usuario' }) usuario: Usuario;
 @Column({ length: 20, nullable: true }) telefono: string | null;
 @Column({ length: 200, nullable: true }) direccion: string | null;
}
*/