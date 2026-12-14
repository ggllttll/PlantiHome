import { useState } from "react";
import ProductCard from "./ProductCard";
import type { Producto } from "../../types";
import type { Categoria } from "../admin/types";

interface StoreHomeProps {
  busqueda: string;
  setBusqueda: (value: string) => void;
  filtroCategoria: string;
  setFiltroCategoria: (value: string) => void;
  categorias: Categoria[];
  plantasFiltradas: Producto[];
  plantas: Producto[];
}

export default function StoreHome({
  busqueda,
  setBusqueda,
  filtroCategoria,
  setFiltroCategoria,
  categorias,
  plantasFiltradas,
  plantas,
}: StoreHomeProps) {
  const [plantaSeleccionadaId, setPlantaSeleccionadaId] = useState("");
  const plantaSeleccionada = plantas.find((p) => p.id === Number(plantaSeleccionadaId));
  const claseInput = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  return (
    <>
      <main>
        <section id="inicio" className="bg-emerald-900 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-14 md:grid-cols-2 md:py-20">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-200">Un espacio más natural</p>
              <h1 className="max-w-xl text-4xl font-bold leading-tight md:text-5xl">Encuentra la planta ideal para tu hogar</h1>
              <p className="mt-4 max-w-lg text-emerald-100">Descubre nuestra selección de plantas y aprende cómo cuidarlas para mantenerlas saludables.</p>
              <a href="#plantas" className="mt-7 inline-block rounded-lg bg-amber-400 px-6 py-3 font-bold text-emerald-950 hover:bg-amber-300">Ver plantas</a>
            </div>
            <img src="https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=1000" alt="Plantas decorativas" className="hidden h-72 w-full rounded-3xl object-cover shadow-2xl md:block" />
          </div>
        </section>

        <section id="plantas" className="mx-auto max-w-6xl px-5 py-12">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Nuestro catálogo</p>
            <h2 className="mt-1 text-3xl font-bold">Plantas disponibles</h2>
            <p className="mt-2 text-slate-600">Explora las plantas disponibles y agrega tus favoritas al carrito.</p>
          </div>
          <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto]">
            <input className={claseInput} placeholder="Buscar una planta..." value={busqueda} onChange={e => setBusqueda(e.target.value)} />
            <select className={claseInput} value={filtroCategoria} onChange={e => setFiltroCategoria(e.target.value)}>
              <option>Todas</option>
              {categorias.filter(c => c.activo).map(c => <option key={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {plantasFiltradas.map(p => <ProductCard key={p.id} producto={p} />)}
            {plantasFiltradas.length === 0 && <p className="col-span-full py-10 text-center text-slate-500">No se encontraron plantas.</p>}
          </div>
        </section>

        <section id="cuidados" className="border-y border-emerald-100 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-12">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Consejos básicos</p>
            <h2 className="mt-1 text-3xl font-bold">Guía de cuidados</h2>
            <div className="mt-7 grid gap-5 md:grid-cols-3">
              {[
                ["Riego", "Comprueba la humedad del sustrato antes de regar. Evita el exceso de agua."],
                ["Iluminación", "Ubica cada planta según sus necesidades de luz natural, directa o indirecta."],
                ["Ubicación", "Considera la ventilación, temperatura y espacio que necesita cada especie."],
              ].map(([t, d]) => (
                <article key={t} className="rounded-xl bg-emerald-50 p-5">
                  <h3 className="font-bold text-emerald-900">{t}</h3>
                  <p className="mt-2 text-sm text-slate-700">{d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="cuidados-por-planta" className="mx-auto max-w-6xl px-5 py-12">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Cuidados personalizados</p>
          <h2 className="mt-1 text-3xl font-bold">Cuidados de cada planta</h2>
          <p className="mt-2 max-w-2xl text-slate-600">Selecciona una planta del catálogo para consultar sus indicaciones específicas de riego, luz, ubicación y recomendaciones.</p>
          <label className="mt-5 block max-w-xl text-sm font-semibold text-slate-700">
            Selecciona una planta
            <select
              value={plantaSeleccionadaId}
              onChange={(e) => setPlantaSeleccionadaId(e.target.value)}
              className={`${claseInput} mt-1`}
            >
              <option value="">Elige una planta...</option>
              {plantas.map((planta) => (
                <option key={planta.id} value={planta.id}>{planta.nombre}</option>
              ))}
            </select>
          </label>
          {plantaSeleccionada ? (
            <article className="mt-5 grid gap-5 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm md:grid-cols-[180px_1fr]">
              <img src={plantaSeleccionada.imagen} alt={plantaSeleccionada.nombre} className="h-44 w-full rounded-xl object-cover" />
              <div>
                <h3 className="text-xl font-bold text-emerald-900">{plantaSeleccionada.nombre}</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    ["💧 Riego", plantaSeleccionada.riego],
                    ["☀️ Iluminación", plantaSeleccionada.iluminacion],
                    ["📅 Frecuencia", plantaSeleccionada.frecuencia],
                    ["📍 Ubicación", plantaSeleccionada.ubicacion],
                    ["🌿 Recomendaciones", plantaSeleccionada.recomendaciones],
                  ].map(([titulo, detalle]) => (
                    <div key={titulo} className="rounded-lg bg-emerald-50 p-3">
                      <b className="text-sm text-emerald-900">{titulo}</b>
                      <p className="mt-1 text-sm text-slate-700">{detalle || "Consulta las indicaciones generales y observa las necesidades de la planta."}</p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ) : (
            <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Aquí aparecerá la guía específica cuando selecciones una planta.</p>
          )}
        </section>
      </main>
      <footer className="bg-emerald-950 px-5 py-6 text-center text-sm text-emerald-100">PlantiHome · Sistema de gestión y comercialización de plantas</footer>
    </>
  );
}
