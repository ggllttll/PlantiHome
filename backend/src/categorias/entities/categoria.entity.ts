import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Planta } from '../../plantas/entities/planta.entity.js';

@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80, unique: true })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ default: true })
  activo: boolean;

  @Column({ type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;

  @OneToMany(() => Planta, (p) => p.categoria)
  plantas: Relation<Planta[]>;
}

/*import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Planta } from '../../plantas/entities/planta.entity.js';
@Entity('categorias')
export class Categoria {
 @PrimaryGeneratedColumn() id: number;
 @Column({ length: 80, unique: true }) nombre: string;
 @Column({ type: 'text', nullable: true }) descripcion: string | null;
 @Column({ default: true }) activo: boolean;
 @Column({ type: 'timestamp', nullable: true }) eliminadoEn: Date | null;
 @OneToMany(() => Planta, p => p.categoria) plantas: Planta[];
}*/
