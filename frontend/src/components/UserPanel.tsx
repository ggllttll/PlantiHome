import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useCart } from "../context/CartContext";
import type { Producto } from "../types";
type Props = {
  role: string;
  usuario: {
    id: number;
    nombre: string;
    apellidos?: string;
    username?: string;
    email: string;
    rol: string;
    clienteId?: number;
    telefono?: string;
  };
  nombre: string;
  onVolverTienda: () => void;
  onLogout: () => void;
};
type Pedido = {
  id: number;
  fechaPedido: string;
  estado: string;
  total: number;
  detalles?: Array<{
    cantidad: number;
    subtotal: number;
    planta?: { nombre: string };
  }>;
};
export default function UserPanel({
  role,
  usuario,
  nombre,
  onVolverTienda,
  onLogout,
}: Props) {
  const { openCart } = useCart();
  const [tab, setTab] = useState(role === "cliente" ? "pedidos" : "dashboard");
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [plantas, setPlantas] = useState<Producto[]>([]);
  const [error, setError] = useState("");
  const [menuAbierto, setMenuAbierto] = useState(false);
  useEffect(() => {
    const cargar = async () => {
      try {
        if (role === "cliente")
          setPedidos(await api<Pedido[]>("/pedidos/mis-pedidos"));
        else {
          const [ps, pl] = await Promise.all([
            api<Pedido[]>("/pedidos"),
            api<Producto[]>("/plantas"),
          ]);
          setPedidos(ps);
          setPlantas(pl);
        }
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "No se pudieron cargar los datos.",
        );
      }
    };
    void cargar();
  }, [role]);
  const cancelarPedido = async (id: number) => {
    if (!window.confirm("¿Deseas cancelar este pedido?")) return;
    try {
      await api(`/pedidos/${id}/cancelar`, { method: "PATCH" });
      setPedidos((actuales) => actuales.map((p) => p.id === id ? { ...p, estado: "Cancelado" } : p));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cancelar el pedido.");
    }
  };
  const cambiarEstado = async (id: number, estado: string) => {
    try {
      await api(`/pedidos/${id}/estado`, {
        method: "PATCH",
        body: JSON.stringify({ estado }),
      });
      setPedidos((p) => p.map((x) => (x.id === id ? { ...x, estado } : x)));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo actualizar el pedido.",
      );
    }
  };
  const menu =
    role === "cliente"
      ? [
          ["pedidos", "Mis pedidos"],
          ["perfil", "Mi perfil"],
        ]
      : [
          ["dashboard", "Resumen"],
          ["pedidos", "Pedidos"],
          ["inventario", "Inventario"],
          ["perfil", "Mi perfil"],
        ];
  return (
    <div className="min-h-screen bg-[#f7faf7] md:flex">
      <aside className="bg-emerald-950 p-4 text-white md:min-h-screen md:w-64">
        <button className="mb-6 text-xl font-bold" onClick={onVolverTienda}>
          PlantiHome
        </button>
        <p className="mb-1 text-xs uppercase text-emerald-300">
          Panel de {role}
        </p>
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="font-semibold">{nombre}</p>
          <button
            className="rounded-lg border border-emerald-700 px-3 py-2 text-sm md:hidden"
            onClick={() => setMenuAbierto((v) => !v)}
            aria-expanded={menuAbierto}
          >
            {menuAbierto ? "Cerrar menú" : "☰ Menú"}
          </button>
        </div>
        <nav className={`${menuAbierto ? "block" : "hidden"} space-y-1 md:block`}>
          {menu.map(([id, label]) => (
            <button
              key={id}
              onClick={() => { setTab(id); setMenuAbierto(false); }}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm ${tab === id ? "bg-emerald-700 font-bold" : "hover:bg-emerald-900"}`}
            >
              {label}
            </button>
          ))}
        </nav>
        <button
          onClick={onVolverTienda}
          className="mt-2 w-full rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold"
        >
          Ir a la tienda
        </button>
        <button
          onClick={openCart}
          className="mt-2 w-full rounded-lg border border-emerald-700 px-3 py-2 text-sm"
        >
          Abrir carrito
        </button>
        <button
          onClick={onLogout}
          className="mt-6 w-full rounded-lg border border-emerald-700 px-3 py-2 text-sm"
        >
          Cerrar sesión
        </button>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-700">PlantiHome / Mi panel</p>
            <h1 className="text-2xl font-bold">
              {tab === "pedidos"
                ? "Pedidos"
                : tab === "inventario"
                  ? "Inventario"
                  : tab === "perfil"
                    ? "Mi perfil"
                    : "Resumen"}
            </h1>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            {role}
          </span>
        </div>
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {tab === "dashboard" && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Pedidos</p>
              <p className="text-2xl font-bold">{pedidos.length}</p>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Plantas activas</p>
              <p className="text-2xl font-bold">{plantas.length}</p>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Total pedidos</p>
              <p className="text-2xl font-bold">
                Bs {pedidos.reduce((s, p) => s + Number(p.total), 0).toFixed(2)}
              </p>
            </div>
          </div>
        )}
        {tab === "inventario" && (
          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-emerald-50">
                <tr>
                  <th className="p-3">Planta</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {plantas.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="p-3 font-semibold">{p.nombre}</td>
                    <td className="p-3">{p.stock}</td>
                    <td className="p-3">
                      {p.stock < 5 ? (
                        <span className="text-red-600">Stock bajo</span>
                      ) : (
                        <span className="text-emerald-700">Disponible</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {tab === "pedidos" && (
          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-emerald-50">
                <tr>
                  <th className="p-3">N.º</th>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Detalle</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="p-3">#{p.id}</td>
                    <td className="p-3">
                      {new Date(p.fechaPedido).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      {p.detalles?.length ? (
                        <ul className="space-y-1">
                          {p.detalles.map((d, i) => (
                            <li key={i}>
                              {d.planta?.nombre || "Planta"} × {d.cantidad}{" "}
                              <span className="text-slate-500">
                                (Bs {Number(d.subtotal).toFixed(2)})
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        "Sin detalle"
                      )}
                    </td>
                    <td className="p-3">
                      {role === "vendedor" && !["Entregado", "Cancelado"].includes(p.estado) ? (
                        <select
                          className="rounded border p-1"
                          value={p.estado}
                          onChange={(e) => void cambiarEstado(p.id, e.target.value)}
                        >
                          {(p.estado === "Pendiente"
                            ? ["Pendiente", "En preparación", "Cancelado"]
                            : p.estado === "En preparación"
                              ? ["En preparación", "Enviado", "Cancelado"]
                              : ["Enviado", "Entregado"]
                          ).map((estado) => <option key={estado}>{estado}</option>)}
                        </select>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{p.estado}</span>
                          {role === "cliente" && p.estado === "Pendiente" && (
                            <button
                              onClick={() => void cancelarPedido(p.id)}
                              className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              Cancelar pedido
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-3">Bs {Number(p.total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {tab === "perfil" && (
          <section className="max-w-xl space-y-4 rounded-xl border bg-white p-5">
            <div>
              <h2 className="font-bold">Mi perfil</h2>
              <p className="mt-1 text-sm text-slate-500">
                Información de la cuenta que inició sesión.
              </p>
            </div>
            <label className="block text-sm">
              Nombre completo
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
                value={[usuario.nombre, usuario.apellidos].filter(Boolean).join(" ")}
                readOnly
              />
            </label>
            <label className="block text-sm">
              Nombre de usuario
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
                value={usuario.username || "No disponible"}
                readOnly
              />
            </label>
            <label className="block text-sm">
              Correo electrónico
              <input
                type="email"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
                value={usuario.email}
                readOnly
              />
            </label>
            <label className="block text-sm">
              Teléfono
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
                value={usuario.telefono || "No registrado"}
                readOnly
              />
            </label>
            <label className="block text-sm">
              Rol
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm capitalize"
                value={usuario.rol}
                readOnly
              />
            </label>
          </section>
        )}
      </main>
    </div>
  );
}
