import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { RolPermiso } from './rol-permiso.entity.js';

@Entity('permisos')
export class Permiso {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80, unique: true })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @OneToMany(() => RolPermiso, (rp) => rp.permiso)
  roles: Relation<RolPermiso[]>;
}

/*import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { RolPermiso } from './rol-permiso.entity.js';
@Entity('permisos')
export class Permiso {
 @PrimaryGeneratedColumn() id: number;
 @Column({ length: 80, unique: true }) nombre: string;
 @Column({ type: 'text', nullable: true }) descripcion: string | null;
 @OneToMany(() => RolPermiso, rp => rp.permiso) roles: RolPermiso[];
}
*/