import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Pedido } from '../../pedidos/entities/pedido.entity.js';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
@Entity('ventas')
export class Venta {
 @PrimaryGeneratedColumn() id: number;
 @Column({ name: 'id_pedido', unique: true }) idPedido: number;
 @OneToOne(() => Pedido, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'id_pedido' }) pedido: Pedido;
 @Column({ name: 'id_usuario' }) idUsuario: number;
 @ManyToOne(() => Usuario, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'id_usuario' }) usuario: Usuario;
 @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }) fechaVenta: Date;
 @Column('double precision') total: number;
 @Column({ length: 30 }) metodoPago: string;
}
