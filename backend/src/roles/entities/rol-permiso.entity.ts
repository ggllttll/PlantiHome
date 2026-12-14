/*import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Rol } from './rol.entity.js';
import { Permiso } from './permiso.entity.js';
@Entity('rol_permiso')
export class RolPermiso {
 @PrimaryColumn() idRol: number;
 @PrimaryColumn() idPermiso: number;
 @ManyToOne(() => Rol, r => r.permisos, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_rol' }) rol: Rol;
 @ManyToOne(() => Permiso, p => p.roles, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'id_permiso' }) permiso: Permiso;
}*/
/*2
import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Rol } from './rol.entity.js';
import { Permiso } from './permiso.entity.js';

@Entity('rol_permiso')
export class RolPermiso {
  @PrimaryColumn()
  idRol: number;

  @PrimaryColumn()
  idPermiso: number;

  @ManyToOne(() => Rol, (r) => r.permisos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_rol' })
  rol: Relation<Rol>;

  @ManyToOne(() => Permiso, (p) => p.roles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_permiso' })
  permiso: Relation<Permiso>;
}

*/
import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Rol } from './rol.entity.js';
import { Permiso } from './permiso.entity.js';

@Entity('rol_permiso')
export class RolPermiso {
  @PrimaryColumn({ name: 'id_rol' })
  idRol: number;

  @PrimaryColumn({ name: 'id_permiso' })
  idPermiso: number;

  @ManyToOne(() => Rol, (r) => r.permisos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_rol' })
  rol: Relation<Rol>;

  @ManyToOne(() => Permiso, (p) => p.roles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_permiso' })
  permiso: Relation<Permiso>;
}
