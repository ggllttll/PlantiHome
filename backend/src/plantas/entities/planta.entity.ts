import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Categoria } from '../../categorias/entities/categoria.entity.js';
import { GuiaCuidado } from '../../cuidados/entities/guia-cuidado.entity.js';
import { Inventario } from '../../inventario/entities/inventario.entity.js';

@Entity('plantas')
export class Planta {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_categoria' })
  idCategoria: number;

  @ManyToOne(() => Categoria, (c) => c.plantas, { eager: true })
  @JoinColumn({ name: 'id_categoria' })
  categoria: Relation<Categoria>;

  @Column({ length: 100 })
  nombre: string;

  @Column('double precision')
  precio: number;

  @Column({ type: 'text', nullable: true })
  imagen: string | null;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ default: true })
  activo: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  creadoEn: Date;

  @OneToOne(() => GuiaCuidado, (g) => g.planta)
  guiaCuidado: Relation<GuiaCuidado>;

  @OneToOne(() => Inventario, (i) => i.planta)
  inventario: Relation<Inventario>;
}

/*import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Categoria } from '../../categorias/entities/categoria.entity.js';
import { GuiaCuidado } from '../../cuidados/entities/guia-cuidado.entity.js';
import { Inventario } from '../../inventario/entities/inventario.entity.js';
@Entity('plantas')
export class Planta {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_categoria' }) idCategoria: number;
 @ManyToOne(() => Categoria, c => c.plantas, { eager: true }) @JoinColumn({ name: 'id_categoria' }) categoria: Categoria;
 @Column({ length: 100 }) nombre: string;
 @Column('double precision') precio: number;
 @Column({ type: 'text', nullable: true }) imagen: string | null;
 @Column({ type: 'text' }) descripcion: string;
 @Column({ default: true }) activo: boolean;
 @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) creadoEn: Date;
 @OneToOne(() => GuiaCuidado, g => g.planta) guiaCuidado: GuiaCuidado;
 @OneToOne(() => Inventario, i => i.planta) inventario: Inventario;
}
*/