/*import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import type { Producto } from '../../types';
interface ProductCardProps { producto: Producto; }
export default function ProductCard({producto}:ProductCardProps){const{añadirItem}=useCart();const[detalle,setDetalle]=useState(false);return <><article className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"><button className="block w-full" onClick={()=>setDetalle(true)} aria-label={`Ver detalles de ${producto.nombre}`}><img src={producto.imagen} alt={producto.nombre} className="block h-48 w-full object-cover"/></button><div className="flex flex-col gap-3 p-4"><div className="flex items-center justify-between gap-2"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{producto.categoria}</span><span className="text-xs text-slate-500">{producto.stock>0?`${producto.stock} disponibles`:'Agotada'}</span></div><button className="text-left text-lg font-bold text-slate-900 hover:text-emerald-700" onClick={()=>setDetalle(true)}>{producto.nombre}</button><p className="min-h-10 text-sm text-slate-600">{producto.descripcion}</p><p className="text-xl font-bold text-emerald-700">Bs {producto.precio.toFixed(2)}</p><div className="flex gap-2"><button onClick={()=>setDetalle(true)} className="flex-1 rounded-lg border border-emerald-700 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">Ver detalles</button><button onClick={()=>añadirItem(producto)} disabled={producto.stock<=0} className="flex-1 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300">{producto.stock>0?'Agregar':'Agotada'}</button></div></div></article>{detalle&&<div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4" onClick={()=>setDetalle(false)}><div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex justify-end"><button onClick={()=>setDetalle(false)} className="rounded-lg border px-3 py-1">✕</button></div><div className="grid gap-6 md:grid-cols-2"><img src={producto.imagen} alt={producto.nombre} className="h-72 w-full rounded-xl object-cover"/><div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{producto.categoria}</span><h2 className="mt-3 text-3xl font-bold">{producto.nombre}</h2><p className="mt-2 text-2xl font-bold text-emerald-700">Bs {producto.precio.toFixed(2)}</p><p className="mt-4 text-slate-600">{producto.descripcion}</p><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-emerald-50 p-3"><b>💧 Riego</b><p className="mt-1 text-sm">{producto.riego||'Consultar guía de cuidados'}</p></div><div className="rounded-lg bg-emerald-50 p-3"><b>☀️ Iluminación</b><p className="mt-1 text-sm">{producto.iluminacion||'Consultar guía de cuidados'}</p></div><div className="rounded-lg bg-slate-50 p-3 sm:col-span-2"><b>Stock</b><p className="mt-1 text-sm">{producto.stock>0?`${producto.stock} unidades disponibles`:'Sin disponibilidad'}</p></div></div><button onClick={()=>{añadirItem(producto);setDetalle(false)}} disabled={producto.stock<=0} className="mt-5 w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800 disabled:bg-slate-300">{producto.stock>0?'Agregar al carrito':'Agotada'}</button></div></div></div></div>}</>}
*/
import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import type { Producto } from '../../types';

interface ProductCardProps {
  producto: Producto;
}

export default function ProductCard({ producto }: ProductCardProps) {
  const { añadirItem } = useCart();
  const [detalle, setDetalle] = useState(false);

  const sinStock = producto.stock <= 0;

  return (
    <>
      <article className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
        <button
          className="block w-full"
          onClick={() => setDetalle(true)}
          aria-label={`Ver detalles de ${producto.nombre}`}
        >
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="block h-48 w-full object-cover"
          />
        </button>

        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              {producto.categoria}
            </span>
            <span className="text-xs text-slate-500">
              {!sinStock ? `${producto.stock} disponibles` : 'Agotada'}
            </span>
          </div>

          <button
            className="text-left text-lg font-bold text-slate-900 hover:text-emerald-700"
            onClick={() => setDetalle(true)}
          >
            {producto.nombre}
          </button>

          <p className="min-h-10 text-sm text-slate-600">{producto.descripcion}</p>

          <p className="text-xl font-bold text-emerald-700">
            Bs {producto.precio.toFixed(2)}
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setDetalle(true)}
              className="flex-1 rounded-lg border border-emerald-700 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              Ver detalles
            </button>
            <button
              onClick={() => añadirItem(producto)}
              disabled={sinStock}
              className="flex-1 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {!sinStock ? 'Agregar' : 'Agotada'}
            </button>
          </div>
        </div>
      </article>

      {detalle && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4"
          onClick={() => setDetalle(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                onClick={() => setDetalle(false)}
                className="rounded-lg border px-3 py-1"
                aria-label="Cerrar ventana"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <img
                src={producto.imagen}
                alt={producto.nombre}
                className="h-72 w-full rounded-xl object-cover"
              />

              <div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  {producto.categoria}
                </span>

                <h2 className="mt-3 text-3xl font-bold">{producto.nombre}</h2>

                <p className="mt-2 text-2xl font-bold text-emerald-700">
                  Bs {producto.precio.toFixed(2)}
                </p>

                <p className="mt-4 text-slate-600">{producto.descripcion}</p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-emerald-50 p-3">
                    <b>💧 Riego</b>
                    <p className="mt-1 text-sm">
                      {producto.riego || 'Consultar guía de cuidados'}
                    </p>
                  </div>

                  <div className="rounded-lg bg-emerald-50 p-3">
                    <b>☀️ Iluminación</b>
                    <p className="mt-1 text-sm">
                      {producto.iluminacion || 'Consultar guía de cuidados'}
                    </p>
                  </div>

                  <div className="rounded-lg bg-emerald-50 p-3">
                    <b>📅 Frecuencia</b>
                    <p className="mt-1 text-sm">{producto.frecuencia || 'Ajustar según la humedad del sustrato'}</p>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-3">
                    <b>📍 Ubicación</b>
                    <p className="mt-1 text-sm">{producto.ubicacion || 'Lugar ventilado con luz adecuada'}</p>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-3 sm:col-span-2">
                    <b>🌿 Recomendaciones</b>
                    <p className="mt-1 text-sm">{producto.recomendaciones || 'Consulta las necesidades particulares de esta especie.'}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2">
                    <b>Stock</b>
                    <p className="mt-1 text-sm">
                      {!sinStock
                        ? `${producto.stock} unidades disponibles`
                        : 'Sin disponibilidad'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    añadirItem(producto);
                    setDetalle(false);
                  }}
                  disabled={sinStock}
                  className="mt-5 w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800 disabled:bg-slate-300"
                >
                  {!sinStock ? 'Agregar al carrito' : 'Agotada'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
