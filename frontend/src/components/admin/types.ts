import type { Producto } from "../../types";

export type Vista = "tienda" | "dashboard" | "plantas" | "categorias" | "cuidados" | "inventario" | "pedidos" | "ventas" | "clientes" | "usuarios" | "seguridad" | "perfil";
export type Categoria = { id: number; nombre: string; descripcion: string; activo: boolean };
export type Pedido = { id: number; cliente: string; fecha: string; estado: string; total: number; detalles?: Array<{ id:number; nombre:string; cantidad:number; precioUnitario:number; subtotal:number }> };
export type Cliente = { id: number; nombre: string; correo: string; telefono: string };

export type PlantaForm = Producto;

export interface UsuarioAdmin { id:number; nombre:string; apellidos:string; username:string; correo:string; idRol:number; activo:boolean; rol?:{id:number;nombre:string}; }
export interface RolAdmin { id:number; nombre:string; descripcion?:string|null; }
