import { useEffect, useState } from "react";
import type { Producto } from "../../types";
import { api } from "../../services/api";
import type {
  Categoria,
  Cliente,
  Pedido,
  Vista,
  UsuarioAdmin,
  RolAdmin,
} from "./types";

interface AdminContentProps {
  usuarioActual: {
    id: number;
    nombre: string;
    apellidos?: string;
    username?: string;
    email: string;
    rol: string;
    clienteId?: number;
    telefono?: string;
  } | null;
  vista: Vista;
  plantas: Producto[];
  plantasActivas: Producto[];
  categorias: Categoria[];
  pedidos: Pedido[];
  clientes: Cliente[];
  totalStock: number;
  totalVentas: number;
  onNuevaPlanta: () => void;
  onEditarPlanta: (planta: Producto) => void;
  onEliminarPlanta: (id: number) => void;
  onNuevaCategoria: () => void;
  onEditarCategoria: (categoria: Categoria) => void;
  onDesactivarCategoria: (id: number) => void;
  onCambiarEstadoPedido: (id: number, estado: string) => void;
  onImprimir: () => void;
  onImprimirPedido: (id: number) => void;
  onPerfilGuardado: () => void;
  usuarios: UsuarioAdmin[];
  roles: RolAdmin[];
  onCambiarRol: (id: number, idRol: number) => Promise<void>;
}

const dinero = (n: number) => `Bs ${n.toFixed(2)}`;
const estadosSiguientes = (estado: string): string[] => {
  const transiciones: Record<string, string[]> = {
    Pendiente: ["Pendiente", "En preparación", "Cancelado"],
    "En preparación": ["En preparación", "Enviado", "Cancelado"],
    Enviado: ["Enviado", "Entregado"],
    Entregado: ["Entregado"],
    Cancelado: ["Cancelado"],
  };
  return transiciones[estado] || [estado];
};
const claseBoton =
  "rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40";

const TODOS_LOS_ESTADOS = [
  "Pendiente",
  "En preparación",
  "Enviado",
  "Entregado",
  "Cancelado",
];

function EstadoPedidoDeslizante({
  estado,
  onSeleccionar,
}: {
  estado: string;
  onSeleccionar: (nuevoEstado: string) => void;
}) {
  const disponibles = estadosSiguientes(estado);
  return (
    <div
      className="w-56 max-w-full overflow-x-auto pb-2"
      aria-label={`Estado actual: ${estado}. Desliza para ver los estados del pedido.`}
    >
      <div className="flex w-max items-center gap-1.5">
        {TODOS_LOS_ESTADOS.map((opcion) => {
          const actual = opcion === estado;
          const habilitado = disponibles.includes(opcion) && !actual;
          return (
            <button
              key={opcion}
              type="button"
              disabled={!habilitado}
              title={
                actual
                  ? `Estado actual: ${opcion}`
                  : habilitado
                    ? `Cambiar a ${opcion}`
                    : `No se puede pasar de ${estado} a ${opcion}`
              }
              onClick={() => onSeleccionar(opcion)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                actual
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : habilitado
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300"
              }`}
            >
              {opcion}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function UsuarioRolRow({
  usuario,
  roles,
  onCambiarRol,
}: {
  usuario: UsuarioAdmin;
  roles: RolAdmin[];
  onCambiarRol: (id: number, idRol: number) => Promise<void>;
}) {
  const [rolSeleccionado, setRolSeleccionado] = useState(usuario.idRol);
  const [guardando, setGuardando] = useState(false);
  useEffect(() => setRolSeleccionado(usuario.idRol), [usuario.idRol]);
  async function guardar() {
    setGuardando(true);
    try {
      await onCambiarRol(usuario.id, rolSeleccionado);
    } finally {
      setGuardando(false);
    }
  }
  return (
    <tr className="border-t">
      <td className="p-3 font-semibold">
        {usuario.nombre} {usuario.apellidos}
      </td>
      <td className="p-3">{usuario.correo}</td>
      <td className="p-3">
        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold">
          {usuario.rol?.nombre || "Sin rol"}
        </span>
      </td>
      <td className="p-3">
        <select
          className="rounded-lg border p-2"
          value={rolSeleccionado}
          onChange={(e) => setRolSeleccionado(Number(e.target.value))}
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.nombre}
            </option>
          ))}
        </select>
      </td>
      <td className="p-3">
        <button
          disabled={guardando || rolSeleccionado === usuario.idRol}
          className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          onClick={() => void guardar()}
        >
          {guardando ? "Guardando..." : "Guardar rol"}
        </button>
      </td>
    </tr>
  );
}

export default function AdminContent({
  usuarioActual,
  vista,
  plantas,
  plantasActivas,
  categorias,
  pedidos,
  clientes,
  totalStock,
  totalVentas,
  onNuevaPlanta,
  onEditarPlanta,
  onEliminarPlanta,
  onNuevaCategoria,
  onEditarCategoria,
  onDesactivarCategoria,
  onCambiarEstadoPedido,
  onImprimir,
  onImprimirPedido,
  usuarios,
  roles,
  onCambiarRol,
}: AdminContentProps) {
  type RegistroAcceso = {
    id: number;
    idUsuario: number | null;
    ip: string;
    evento: string;
    navegador: string | null;
    userAgent?: string | null;
    fechaHora: string;
    usuario?: { username: string; correo: string } | null;
  };
  const [accesos, setAccesos] = useState<RegistroAcceso[]>([]);
  const [filtroUsuario, setFiltroUsuario] = useState("");
  const [filtroEvento, setFiltroEvento] = useState("");
  const [filtroDesde, setFiltroDesde] = useState("");
  const [filtroHasta, setFiltroHasta] = useState("");
  const [cargandoAccesos, setCargandoAccesos] = useState(false);
  const [errorAccesos, setErrorAccesos] = useState("");

  async function cargarAccesos(
    filtros: {
      idUsuario?: number;
      evento?: string;
      desde?: string;
      hasta?: string;
    } = {},
  ) {
    setCargandoAccesos(true);
    setErrorAccesos("");
    try {
      const params = new URLSearchParams();
      if (filtros.idUsuario) params.set("idUsuario", String(filtros.idUsuario));
      if (filtros.evento) params.set("evento", filtros.evento);
      if (filtros.desde) params.set("desde", filtros.desde);
      if (filtros.hasta) params.set("hasta", filtros.hasta);
      const query = params.toString();
      const datos = await api<RegistroAcceso[]>(
        `/logs${query ? `?${query}` : ""}`,
      );
      setAccesos(datos);
    } catch (error) {
      setErrorAccesos(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar los accesos.",
      );
    } finally {
      setCargandoAccesos(false);
    }
  }

  useEffect(() => {
    if (vista === "seguridad") void cargarAccesos();
  }, [vista]);
  if (vista === "dashboard") {
    const estados = [
      "Pendiente",
      "En preparación",
      "Enviado",
      "Entregado",
      "Cancelado",
    ];
    const meses = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - (5 - i));
      return {
        year: d.getFullYear(),
        month: d.getMonth(),
        label: d.toLocaleDateString("es-BO", { month: "short" }),
      };
    });
    const ventasMensuales = meses.map((m) => ({
      ...m,
      total: pedidos
        .filter((p) => {
          const fecha = new Date(`${p.fecha}T12:00:00`);
          return (
            p.estado === "Entregado" &&
            fecha.getFullYear() === m.year &&
            fecha.getMonth() === m.month
          );
        })
        .reduce((s, p) => s + p.total, 0),
    }));
    const pedidosMensuales = meses.map((m) => ({
      ...m,
      total: pedidos.filter((p) => {
        const fecha = new Date(`${p.fecha}T12:00:00`);
        return fecha.getFullYear() === m.year && fecha.getMonth() === m.month;
      }).length,
    }));
    const vendidos = new Map<string, number>();
    pedidos
      .filter((p) => p.estado !== "Cancelado")
      .forEach((p) =>
        (p.detalles || []).forEach((d) =>
          vendidos.set(d.nombre, (vendidos.get(d.nombre) || 0) + d.cantidad),
        ),
      );
    const topPlantas = [...vendidos.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxVentas = Math.max(1, ...ventasMensuales.map((m) => m.total));
    const maxPedidos = Math.max(1, ...pedidosMensuales.map((m) => m.total));
    const maxVendidos = Math.max(1, ...topPlantas.map(([, n]) => n));
    const stockBajo = plantasActivas.filter((p) => p.stock < 5).length;
    const stockNormal = plantasActivas.length - stockBajo;
    const maxEstado = Math.max(
      1,
      ...estados.map((e) => pedidos.filter((p) => p.estado === e).length),
    );

    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Plantas activas", String(plantasActivas.length)],
            ["Unidades en inventario", String(totalStock)],
            ["Pedidos registrados", String(pedidos.length)],
            ["Ventas entregadas", dinero(totalVentas)],
          ].map(([l, v]) => (
            <article key={l} className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">{l}</p>
              <p className="mt-2 text-2xl font-bold text-emerald-800">{v}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <section className="rounded-xl border bg-white p-5">
            <h3 className="font-bold">Plantas por categoría</h3>
            <div className="mt-5 space-y-4">
              {categorias
                .filter((c) => c.activo)
                .map((c) => {
                  const n = plantasActivas.filter(
                    (p) => p.categoria === c.nombre,
                  ).length;
                  const pct = plantasActivas.length
                    ? (n / plantasActivas.length) * 100
                    : 0;
                  return (
                    <div key={c.id}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span>{c.nombre}</span>
                        <b>{n}</b>
                      </div>
                      <div className="h-3 rounded-full bg-slate-100">
                        <div
                          className="h-3 rounded-full bg-emerald-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>

          <section className="rounded-xl border bg-white p-5">
            <h3 className="font-bold">Pedidos por estado</h3>
            <div className="mt-5 space-y-3">
              {estados.map((e) => {
                const n = pedidos.filter((p) => p.estado === e).length;
                return (
                  <div key={e}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{e}</span>
                      <b>{n}</b>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100">
                      <div
                        className="h-3 rounded-full bg-amber-500"
                        style={{ width: `${(n / maxEstado) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border bg-white p-5">
            <h3 className="font-bold">Ventas de los últimos 6 meses</h3>
            <p className="mt-1 text-xs text-slate-500">
              Solo se consideran pedidos entregados.
            </p>
            <div className="mt-5 space-y-3">
              {ventasMensuales.map((m) => (
                <div key={`${m.year}-${m.month}`}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="capitalize">
                      {m.label} {m.year}
                    </span>
                    <b>{dinero(m.total)}</b>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100">
                    <div
                      className="h-3 rounded-full bg-emerald-600"
                      style={{ width: `${(m.total / maxVentas) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border bg-white p-5">
            <h3 className="font-bold">Cantidad de pedidos por mes</h3>
            <div className="mt-5 space-y-3">
              {pedidosMensuales.map((m) => (
                <div key={`${m.year}-${m.month}`}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="capitalize">
                      {m.label} {m.year}
                    </span>
                    <b>{m.total}</b>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100">
                    <div
                      className="h-3 rounded-full bg-sky-600"
                      style={{ width: `${(m.total / maxPedidos) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border bg-white p-5">
            <h3 className="font-bold">Plantas más solicitadas</h3>
            <p className="mt-1 text-xs text-slate-500">
              Unidades incluidas en pedidos no cancelados.
            </p>
            <div className="mt-5 space-y-3">
              {topPlantas.length ? (
                topPlantas.map(([nombre, cantidad]) => (
                  <div key={nombre}>
                    <div className="mb-1 flex justify-between gap-3 text-sm">
                      <span className="truncate">{nombre}</span>
                      <b>{cantidad}</b>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100">
                      <div
                        className="h-3 rounded-full bg-violet-600"
                        style={{ width: `${(cantidad / maxVendidos) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">
                  Aún no hay ventas registradas.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-xl border bg-white p-5">
            <h3 className="font-bold">Estado del inventario</h3>
            <p className="mt-1 text-xs text-slate-500">
              Se considera stock bajo cuando hay menos de 5 unidades.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-red-50 p-4">
                <p className="text-sm text-red-700">Plantas con stock bajo</p>
                <p className="mt-1 text-2xl font-bold text-red-800">
                  {stockBajo}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-4">
                <p className="text-sm text-emerald-700">
                  Plantas con stock suficiente
                </p>
                <p className="mt-1 text-2xl font-bold text-emerald-800">
                  {stockNormal}
                </p>
              </div>
            </div>
            <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-slate-100">
              <div
                className="bg-red-500"
                style={{
                  width: `${plantasActivas.length ? (stockBajo / plantasActivas.length) * 100 : 0}%`,
                }}
              />
              <div
                className="bg-emerald-600"
                style={{
                  width: `${plantasActivas.length ? (stockNormal / plantasActivas.length) * 100 : 0}%`,
                }}
              />
            </div>
          </section>
        </div>
      </>
    );
  }

  if (vista === "plantas")
    return (
      <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            Consulta todos los datos de las plantas. Desliza horizontalmente para ver las demás columnas.
          </p>
          <button className={claseBoton} onClick={onNuevaPlanta}>
            + Nueva planta
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[1900px] table-auto text-left text-sm">
            <thead className="bg-emerald-50 text-emerald-950">
              <tr>
                <th className="min-w-[70px] p-3">ID</th>
                <th className="sticky left-0 z-20 min-w-[220px] bg-emerald-50 p-3">Planta</th>
                <th className="min-w-[110px] p-3">Precio</th>
                <th className="min-w-[90px] p-3">Stock</th>
                <th className="min-w-[280px] p-3">Descripción</th>
                <th className="min-w-[150px] p-3">Categoría</th>
                <th className="min-w-[220px] p-3">Riego</th>
                <th className="min-w-[220px] p-3">Iluminación</th>
                <th className="min-w-[220px] p-3">Frecuencia de riego</th>
                <th className="min-w-[220px] p-3">Ubicación recomendada</th>
                <th className="min-w-[280px] p-3">Recomendaciones</th>
                <th className="sticky right-0 z-20 min-w-[170px] bg-emerald-50 p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {plantas.map((p) => (
                <tr key={p.id} className="border-t border-slate-100 align-top">
                  <td className="p-3">{p.id}</td>
                  <td className="sticky left-0 z-10 bg-white p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imagen}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                        alt={p.nombre}
                      />
                      <span className="font-semibold">{p.nombre}</span>
                    </div>
                  </td>
                  
                  <td className="whitespace-nowrap p-3">{dinero(Number(p.precio) || 0)}</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="whitespace-normal p-3">{p.descripcion || "—"}</td>
                  <td className="p-3">{p.categoria || "—"}</td>
                  <td className="whitespace-normal p-3">{p.riego || "—"}</td>
                  <td className="whitespace-normal p-3">{p.iluminacion || "—"}</td>
                  <td className="whitespace-normal p-3">{p.frecuencia || "—"}</td>
                  <td className="whitespace-normal p-3">{p.ubicacion || "—"}</td>
                  <td className="whitespace-normal p-3">{p.recomendaciones || "—"}</td>
                  <td className="sticky right-0 z-10 bg-white p-3">
                    <div className="flex flex-col gap-2">
                      <button
                        className="rounded-md border px-3 py-1.5 text-left"
                        onClick={() => onEditarPlanta(p)}
                      >
                        Editar
                      </button>
                      <button
                        className="rounded-md border border-red-200 px-3 py-1.5 text-left text-red-600"
                        onClick={() => onEliminarPlanta(p.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );

  if (vista === "categorias")
    return (
      <>
        <div className="mb-4 flex justify-between">
          <p className="text-sm text-slate-600">
            Organiza las plantas por tipo o ubicación.
          </p>
          <button className={claseBoton} onClick={onNuevaCategoria}>
            + Nueva categoría
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {categorias.map((c) => (
            <article key={c.id} className="rounded-xl border bg-white p-4">
              <div className="flex justify-between">
                <h3 className="font-bold">{c.nombre}</h3>
                <span className="text-xs text-slate-500">
                  {c.activo ? "Activa" : "Inactiva"}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{c.descripcion}</p>
              <p className="mt-2 text-sm">
                Plantas:{" "}
                {plantasActivas.filter((p) => p.categoria === c.nombre).length}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  className="rounded-md border px-3 py-1 text-sm"
                  onClick={() => onEditarCategoria(c)}
                >
                  Editar
                </button>
                {c.activo && (
                  <button
                    className="rounded-md border px-3 py-1 text-sm text-red-600"
                    onClick={() => onDesactivarCategoria(c.id)}
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </>
    );

  if (vista === "cuidados")
    return (
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-emerald-50">
            <tr>
              <th className="p-3">Planta</th>
              <th className="p-3">Riego</th>
              <th className="p-3">Iluminación</th>
            </tr>
          </thead>
          <tbody>
            {plantasActivas.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3 font-semibold">{p.nombre}</td>
                <td className="p-3">{p.riego}</td>
                <td className="p-3">{p.iluminacion}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="p-3 text-xs text-slate-500">
          Los datos de cuidados se editan desde el formulario de cada planta.
        </p>
      </div>
    );

  if (vista === "inventario")
    return (
      <>
        <p className="mb-4 text-sm text-slate-600">
          Existencias actuales y alertas de stock bajo (menos de 5 unidades).
        </p>
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-emerald-50">
              <tr>
                <th className="p-3">Planta</th>
                <th className="p-3">Existencias</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {plantasActivas.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="p-3">{p.nombre}</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="p-3">
                    {p.stock < 5 ? (
                      <span className="font-semibold text-red-600">
                        Stock bajo
                      </span>
                    ) : (
                      <span className="text-emerald-700">Disponible</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );

  if (vista === "pedidos" || vista === "ventas")
    return (
      <>
        <div className="mb-4 flex flex-wrap justify-end gap-2">
          <button
            className="rounded-lg border px-4 py-2 text-sm font-semibold"
            onClick={onImprimir}
          >
            Reporte general PDF
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-emerald-50">
              <tr>
                <th className="p-3">N.º</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Fecha</th>
                <th className="p-3">Detalle de compra</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Total</th>
                <th className="p-3">PDF</th>
              </tr>
            </thead>
            <tbody>
              {pedidos
                .filter((p) => vista === "pedidos" || p.estado === "Entregado")
                .map((p) => (
                  <tr key={p.id} className="border-t align-top">
                    <td className="p-3 font-semibold">#{p.id}</td>
                    <td className="p-3">{p.cliente}</td>
                    <td className="p-3">{p.fecha}</td>
                    <td className="p-3 min-w-64">
                      {p.detalles?.length ? (
                        <ul className="space-y-1">
                          {p.detalles.map((d) => (
                            <li key={d.id}>
                              <b>{d.nombre}</b> × {d.cantidad}
                              <span className="text-slate-500">
                                {" "}
                                · Bs {Number(d.subtotal).toFixed(2)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-slate-400">Sin detalle</span>
                      )}
                    </td>
                    <td className="p-3">
                      <EstadoPedidoDeslizante
                        estado={p.estado}
                        onSeleccionar={(nuevoEstado) =>
                          onCambiarEstadoPedido(p.id, nuevoEstado)
                        }
                      />
                    </td>
                    <td className="p-3 font-semibold">{dinero(p.total)}</td>
                    <td className="p-3">
                      <button
                        className="rounded border px-3 py-1 text-emerald-700 hover:bg-emerald-50"
                        onClick={() => onImprimirPedido(p.id)}
                      >
                        PDF
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </>
    );

  if (vista === "clientes")
    return (
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-emerald-50">
            <tr>
              <th className="p-3">Cliente</th>
              <th className="p-3">Correo</th>
              <th className="p-3">Teléfono</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3">{c.nombre}</td>
                <td className="p-3">{c.correo}</td>
                <td className="p-3">{c.telefono}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  if (vista === "usuarios")
    return (
      <div className="space-y-4">
        <div className="rounded-xl border bg-white p-5">
          <h3 className="font-bold">Usuarios y roles</h3>
          <p className="mt-2 text-sm text-slate-600">
            Selecciona el nuevo rol y pulsa <b>Guardar rol</b>.
          </p>
        </div>
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-emerald-50">
              <tr>
                <th className="p-3">Usuario</th>
                <th className="p-3">Correo</th>
                <th className="p-3">Rol actual</th>
                <th className="p-3">Nuevo rol</th>
                <th className="p-3">Acción</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <UsuarioRolRow
                  key={u.id}
                  usuario={u}
                  roles={roles}
                  onCambiarRol={onCambiarRol}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );

  if (vista === "seguridad")
    return (
      <div className="space-y-5">
        <section className="rounded-xl border bg-white p-5">
          <h3 className="font-bold">Seguridad de cuenta</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
            <li>Contraseña con indicador de fortaleza.</li>
            <li>
              Bloqueo temporal después de tres intentos fallidos durante 15
              minutos.
            </li>
            <li>CAPTCHA visual antes de iniciar sesión.</li>
          </ul>
        </section>
        <section className="rounded-xl border bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-bold">Bitácora de accesos</h3>
              <p className="mt-1 text-sm text-slate-600">
                Últimos 200 registros de ingreso, salida e intentos fallidos.
              </p>
            </div>
            <button className={claseBoton} onClick={() => void cargarAccesos()}>
              Actualizar
            </button>
          </div>
          <form
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
            onSubmit={(e) => {
              e.preventDefault();
              void cargarAccesos({
                idUsuario: filtroUsuario ? Number(filtroUsuario) : undefined,
                evento: filtroEvento || undefined,
                desde: filtroDesde ? `${filtroDesde}T00:00:00` : undefined,
                hasta: filtroHasta ? `${filtroHasta}T23:59:59` : undefined,
              });
            }}
          >
            <label className="text-xs font-semibold text-slate-600">
              ID usuario
              <input
                type="number"
                min="1"
                value={filtroUsuario}
                onChange={(e) => setFiltroUsuario(e.target.value)}
                className="mt-1 w-full rounded-lg border p-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Evento
              <select
                value={filtroEvento}
                onChange={(e) => setFiltroEvento(e.target.value)}
                className="mt-1 w-full rounded-lg border p-2 text-sm"
              >
                <option value="">Todos</option>
                <option value="INGRESO">Ingreso</option>
                <option value="SALIDA">Salida</option>
                <option value="INTENTO_FALLIDO">Intento fallido</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Desde
              <input
                type="date"
                value={filtroDesde}
                onChange={(e) => setFiltroDesde(e.target.value)}
                className="mt-1 w-full rounded-lg border p-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Hasta
              <input
                type="date"
                value={filtroHasta}
                onChange={(e) => setFiltroHasta(e.target.value)}
                className="mt-1 w-full rounded-lg border p-2 text-sm"
              />
            </label>
            <div className="flex items-end gap-2">
              <button type="submit" className={claseBoton}>
                Buscar
              </button>
              <button
                type="button"
                className="rounded-lg border px-3 py-2 text-sm"
                onClick={() => {
                  setFiltroUsuario("");
                  setFiltroEvento("");
                  setFiltroDesde("");
                  setFiltroHasta("");
                  void cargarAccesos();
                }}
              >
                Limpiar
              </button>
            </div>
          </form>
          {errorAccesos && (
            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {errorAccesos}
            </p>
          )}
          <div className="mt-4 overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-emerald-50">
                <tr>
                  {["Fecha y hora", "Usuario", "Evento", "IP", "Navegador"].map(
                    (c) => (
                      <th key={c} className="p-3">
                        {c}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {accesos.map((a) => (
                  <tr key={a.id} className="border-t">
                    <td className="whitespace-nowrap p-3">
                      {new Date(a.fechaHora).toLocaleString("es-BO", {
                        timeZone: "America/La_Paz",
                        hour12: true,
                      })}
                    </td>

                    <td className="p-3">
                      {a.usuario?.username ||
                        (a.idUsuario
                          ? `Usuario #${a.idUsuario}`
                          : "No identificado")}
                      <div className="text-xs text-slate-400">
                        {a.usuario?.correo || ""}
                      </div>
                    </td>
                    <td className="p-3">
                      <span
                        className={
                          a.evento === "INGRESO"
                            ? "font-semibold text-emerald-700"
                            : a.evento === "SALIDA"
                              ? "font-semibold text-blue-700"
                              : "font-semibold text-amber-700"
                        }
                      >
                        {a.evento}
                      </span>
                    </td>
                    <td className="p-3">{a.ip}</td>
                    <td className="p-3" title={a.userAgent || ""}>
                      {a.navegador || "Desconocido"}
                    </td>
                  </tr>
                ))}
                {!cargandoAccesos && accesos.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-5 text-center text-slate-400">
                      No hay registros para mostrar.
                    </td>
                  </tr>
                )}
                {cargandoAccesos && (
                  <tr>
                    <td colSpan={5} className="p-5 text-center text-slate-500">
                      Cargando accesos...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Se muestran como máximo 200 registros. El nombre del navegador se
            obtiene de la cabecera User-Agent.
          </p>
        </section>
      </div>
    );

  if (vista === "perfil")
    return (
      <section className="max-w-xl space-y-4 rounded-xl border bg-white p-5">
        <div>
          <h3 className="font-bold">Mi perfil</h3>
          <p className="mt-1 text-sm text-slate-500">
            Información de la cuenta que inició sesión.
          </p>
        </div>
        <label className="block text-sm">
          Nombre completo
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
            value={
              [usuarioActual?.nombre, usuarioActual?.apellidos]
                .filter(Boolean)
                .join(" ") || "No disponible"
            }
            readOnly
          />
        </label>
        <label className="block text-sm">
          Nombre de usuario
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
            value={usuarioActual?.username || "No disponible"}
            readOnly
          />
        </label>
        <label className="block text-sm">
          Correo electrónico
          <input
            type="email"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
            value={usuarioActual?.email || ""}
            readOnly
          />
        </label>
        <label className="block text-sm">
          Teléfono
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
            value={usuarioActual?.telefono || "No registrado"}
            readOnly
          />
        </label>
        <label className="block text-sm">
          Rol
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm capitalize"
            value={usuarioActual?.rol || "No disponible"}
            readOnly
          />
        </label>
      </section>
    );

  return null;
}
