import { productos } from "../../data/productos.data";
import ProductCard from "./ProductCard";
interface ProductListProps { categoriaSeleccionada: string; }
export default function ProductList({ categoriaSeleccionada }: ProductListProps) {
  const filtrados = categoriaSeleccionada === "Todas" ? productos : productos.filter(p => p.categoria === categoriaSeleccionada);
  return <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{filtrados.map(p=><ProductCard key={p.id} producto={p}/>)}</section>;
}
