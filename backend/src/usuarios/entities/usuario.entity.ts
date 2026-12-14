import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Rol } from '../../roles/entities/rol.entity.js';
import { Cliente } from '../../clientes/entities/cliente.entity.js';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nombre: string;

  @Column({ length: 100 })
  apellidos: string;

  @Column({ unique: true, length: 150 })
  username: string;

  @Column({ unique: true, length: 150 })
  correo: string;

  @Column({ select: false, name: 'password_hash' })
  passwordHash: string;

  @Column({ name: 'id_rol' })
  idRol: number;

  @ManyToOne(() => Rol, (r) => r.usuarios, { eager: true })
  @JoinColumn({ name: 'id_rol' })
  rol: Relation<Rol>;

  @Column({ default: 0 })
  intentosFallidos: number;

  @Column({ type: 'timestamp', nullable: true })
  bloqueadoHasta: Date | null;

  @Column({ default: true })
  activo: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fechaRegistro: Date;

  @OneToOne(() => Cliente, (c) => c.usuario)
  cliente: Relation<Cliente>;
}

/*import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Rol } from '../../roles/entities/rol.entity.js';
import { Cliente } from '../../clientes/entities/cliente.entity.js';
@Entity('usuarios')
export class Usuario {
 @PrimaryGeneratedColumn() id: number;
 @Column({ length: 100 }) nombre: string;
 @Column({ length: 100 }) apellidos: string;
 @Column({ unique: true, length: 150 }) username: string;
 @Column({ unique: true, length: 150 }) correo: string;
 @Column({ select: false, name: 'password_hash' }) passwordHash: string;
 @Column({ name: 'id_rol' }) idRol: number;
 @ManyToOne(() => Rol, r => r.usuarios, { eager: true }) @JoinColumn({ name: 'id_rol' }) rol: Rol;
 @Column({ default: 0 }) intentosFallidos: number;
 @Column({ type: 'timestamp', nullable: true }) bloqueadoHasta: Date | null;
 @Column({ default: true }) activo: boolean;
 @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) fechaRegistro: Date;
 @OneToOne(() => Cliente, c => c.usuario) cliente: Cliente;
}
*/