import { useState } from "react";
import type { Producto } from "../types";
import type {
  Categoria,
  Cliente,
  Pedido,
  Vista,
  UsuarioAdmin,
  RolAdmin,
} from "./admin/types";
import AdminContent from "./admin/AdminContent";

interface AdminPanelProps {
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
  setVista: (vista: Vista) => void;
  titulo: string;
  alerta: string;
  setAlerta: (value: string) => void;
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
  onVolverTienda: () => void;
  onLogout: () => void;
}

const menu: { id: Vista; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "plantas", label: "Gestión de plantas" },
  { id: "categorias", label: "Categorías" },
  { id: "cuidados", label: "Guía de cuidados" },
  { id: "inventario", label: "Inventario" },
  { id: "pedidos", label: "Pedidos" },
  { id: "ventas", label: "Ventas" },
  { id: "clientes", label: "Clientes" },
  { id: "usuarios", label: "Usuarios y roles" },
  { id: "seguridad", label: "Seguridad y accesos" },
  { id: "perfil", label: "Mi perfil" },
];

export default function AdminPanel(props: AdminPanelProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-emerald-950 p-4 text-white md:min-h-screen md:w-64 md:p-5">
        <button
          className="mb-5 text-left text-xl font-bold"
          onClick={props.onVolverTienda}
        >
          PlantiHome
        </button>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs uppercase tracking-wider text-emerald-300">Administración</p>
          <button
            className="rounded-lg border border-emerald-700 px-3 py-2 text-sm md:hidden"
            onClick={() => setMenuAbierto((v) => !v)}
            aria-expanded={menuAbierto}
          >
            {menuAbierto ? "Cerrar menú" : "☰ Menú"}
          </button>
        </div>
        <nav className={`${menuAbierto ? "grid" : "hidden"} max-h-[55vh] grid-cols-2 gap-1 overflow-y-auto pr-1 md:grid md:max-h-[calc(100vh-13rem)] md:grid-cols-1`}>
          {menu.map((m) => (
            <button
              key={m.id}
              onClick={() => { props.setVista(m.id); setMenuAbierto(false); }}
              className={`rounded-lg px-3 py-2 text-left text-sm ${props.vista === m.id ? "bg-emerald-700 font-bold" : "text-emerald-100 hover:bg-emerald-900"}`}
            >
              {m.label}
            </button>
          ))}
        </nav>
        <button
          onClick={props.onVolverTienda}
          className="mt-5 w-full rounded-lg border border-emerald-700 px-3 py-2 text-sm hover:bg-emerald-900"
        >
          ← Volver a la tienda
        </button>{" "}
        <button
          onClick={props.onLogout}
          className="mt-2 w-full rounded-lg border border-red-300/40 px-3 py-2 text-sm text-red-100 hover:bg-red-950"
        >
          Cerrar sesión
        </button>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-emerald-700">
              PlantiHome / Administración
            </p>
            <h1 className="mt-1 text-2xl font-bold">{props.titulo}</h1>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            Administrador
          </span>
        </div>
        {props.alerta && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {props.alerta}
            <button onClick={() => props.setAlerta("")}>✕</button>
          </div>
        )}
        <AdminContent
          usuarioActual={props.usuarioActual}
          vista={props.vista}
          plantas={props.plantas}
          plantasActivas={props.plantasActivas}
          categorias={props.categorias}
          pedidos={props.pedidos}
          clientes={props.clientes}
          totalStock={props.totalStock}
          totalVentas={props.totalVentas}
          onNuevaPlanta={props.onNuevaPlanta}
          onEditarPlanta={props.onEditarPlanta}
          onEliminarPlanta={props.onEliminarPlanta}
          onNuevaCategoria={props.onNuevaCategoria}
          onEditarCategoria={props.onEditarCategoria}
          onDesactivarCategoria={props.onDesactivarCategoria}
          onCambiarEstadoPedido={props.onCambiarEstadoPedido}
          onImprimir={props.onImprimir}
          onImprimirPedido={props.onImprimirPedido}
          onPerfilGuardado={props.onPerfilGuardado}
          usuarios={props.usuarios}
          roles={props.roles}
          onCambiarRol={props.onCambiarRol}
        />
      </main>
    </div>
  );
}
