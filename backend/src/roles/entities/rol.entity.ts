import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
import { RolPermiso } from './rol-permiso.entity.js';

@Entity('roles')
export class Rol {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 40, unique: true })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @OneToMany(() => Usuario, (u) => u.rol)
  usuarios: Relation<Usuario[]>;

  @OneToMany(() => RolPermiso, (rp) => rp.rol)
  permisos: Relation<RolPermiso[]>;
}

/*import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
import { RolPermiso } from './rol-permiso.entity.js';
@Entity('roles')
export class Rol {
 @PrimaryGeneratedColumn() id: number;
 @Column({ length: 40, unique: true }) nombre: string;
 @Column({ type: 'text', nullable: true }) descripcion: string | null;
 @OneToMany(() => Usuario, u => u.rol) usuarios: Usuario[];
 @OneToMany(() => RolPermiso, rp => rp.rol) permisos: RolPermiso[];
}
*/