export interface Producto {
  id: number
  nombre: string
  precio: number
  imagen: string
  categoria: string
  categoriaId?: number
  descripcion: string
  stock: number
  riego: string
  iluminacion: string
  ubicacion?: string
  frecuencia?: string
  recomendaciones?: string
  activo?: boolean
}
export interface CarritoItem extends Producto { cantidad: number }
