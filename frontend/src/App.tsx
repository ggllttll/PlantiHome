import { useEffect, useMemo, useState } from "react";
import Cart from "./components/Cart";
import Header from "./components/Header";
import StoreHome from "./components/tienda/StoreHome";
import AdminPanel from "./components/AdminPanel";
import UserPanel from "./components/UserPanel";
import PlantModal from "./components/admin/PlantModal";
import CategoryModal from "./components/admin/CategoryModal";
import AuthModal from "./components/AuthModal";
import { api, API_URL, getToken } from "./services/api";
import { CartProvider, useCart } from "./context/CartContext";
import { productos as datosIniciales } from "./data/productos.data";
import type { Producto } from "./types";
import type {
  Categoria,
  Cliente,
  Pedido,
  Vista,
  UsuarioAdmin,
  RolAdmin,
} from "./components/admin/types";

const categoriasIniciales: Categoria[] = [
  {
    id: 1,
    nombre: "Interior",
    descripcion: "Plantas para espacios interiores",
    activo: true,
  },
  {
    id: 2,
    nombre: "Suculentas",
    descripcion: "Plantas que almacenan agua",
    activo: true,
  },
  { id: 3, nombre: "Cactus", descripcion: "Cactus ornamentales", activo: true },
];
const dinero = (n: number) => `Bs ${n.toFixed(2)}`;

function Contenido() {
  const [vista, setVista] = useState<Vista>("tienda");
  const [authOpen, setAuthOpen] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState<{
    id: number;
    nombre: string;
    apellidos?: string;
    username?: string;
    email: string;
    rol: string;
    clienteId?: number;
    telefono?: string;
  } | null>(null);
  const [panelUsuario, setPanelUsuario] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [plantas, setPlantas] = useState<Producto[]>(() => {
    try {
      const guardado = localStorage.getItem("plantihome_plantas");
      return guardado ? (JSON.parse(guardado) as Producto[]).filter((p) => (p as Producto & { activo?: boolean }).activo !== false) : datosIniciales;
    } catch {
      return datosIniciales;
    }
  });
  const [categorias, setCategorias] = useState<Categoria[]>(() => {
    try {
      const guardado = localStorage.getItem("plantihome_categorias");
      return guardado ? JSON.parse(guardado) : categoriasIniciales;
    } catch {
      return categoriasIniciales;
    }
  });
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [roles, setRoles] = useState<RolAdmin[]>([]);
  const [modalPlanta, setModalPlanta] = useState(false);
  const [editando, setEditando] = useState<Producto | null>(null);
  const [modalCategoria, setModalCategoria] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState<Categoria | null>(
    null,
  );
  const [alerta, setAlerta] = useState("");
  const [pdfCargando, setPdfCargando] = useState(false);
  const [nombreCategoria, setNombreCategoria] = useState("");
  const [descCategoria, setDescCategoria] = useState("");
  const [form, setForm] = useState<Producto>({
    id: 0,
    nombre: "",
    precio: 0,
    imagen: "",
    categoria: "Interior",
    descripcion: "",
    stock: 0,
    riego: "",
    iluminacion: "",
    ubicacion: "",
    frecuencia: "",
    recomendaciones: "",
  });
  const { items, subtotal, limpiarCarrito, closeCart } = useCart();

  useEffect(() => {
    localStorage.setItem("plantihome_plantas", JSON.stringify(plantas));
  }, [plantas]);
  useEffect(() => {
    if (!alerta) return;
    const temporizador = window.setTimeout(() => setAlerta(""), 4000);
    return () => window.clearTimeout(temporizador);
  }, [alerta]);
  useEffect(() => {
    api<Producto[]>("/plantas")
      .then((data) =>
        setPlantas(data.map((p) => ({ ...p, imagen: p.imagen || "" }))),
      )
      .catch(() => {});
    api<Categoria[]>("/categorias")
      .then((data) => setCategorias(data))
      .catch(() => {});
  }, []);
  useEffect(() => {
    localStorage.setItem("plantihome_categorias", JSON.stringify(categorias));
  }, [categorias]);

  const plantasActivas = plantas.filter(
    (p) => (p as Producto & { activo?: boolean }).activo !== false,
  );
  const plantasFiltradas = useMemo(
    () =>
      plantasActivas.filter(
        (p) =>
          (filtroCategoria === "Todas" || p.categoria === filtroCategoria) &&
          `${p.nombre} ${p.descripcion}`
            .toLowerCase()
            .includes(busqueda.toLowerCase()),
      ),
    [plantasActivas, filtroCategoria, busqueda],
  );
  const totalStock = plantasActivas.reduce((s, p) => s + p.stock, 0);
  const totalVentas = pedidos
    .filter((p) => p.estado === "Entregado")
    .reduce((s, p) => s + p.total, 0);
  const titulo =
    (
      {
        dashboard: "Dashboard",
        plantas: "Gestión de plantas",
        categorias: "Categorías",
        cuidados: "Guía de cuidados",
        inventario: "Inventario",
        pedidos: "Pedidos",
        ventas: "Ventas",
        clientes: "Clientes",
        usuarios: "Usuarios y roles",
        seguridad: "Seguridad y accesos",
        perfil: "Mi perfil",
      } as Record<string, string>
    )[vista] || "Inicio";

  function abrirNuevaPlanta() {
    setEditando(null);
    setForm({
      id: 0,
      nombre: "",
      precio: 0,
      imagen: "",
      categoria: categorias.find((c) => c.activo)?.nombre || "Interior",
      descripcion: "",
      stock: 0,
      riego: "",
      iluminacion: "",
      ubicacion: "",
      frecuencia: "",
      recomendaciones: "",
    });
    setModalPlanta(true);
  }
  function editarPlanta(planta: Producto) {
    setEditando(planta);
    setForm(planta);
    setModalPlanta(true);
  }
  async function guardarPlanta(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.nombre.trim() ||
      !form.descripcion.trim() ||
      form.precio <= 0 ||
      form.stock < 0 ||
      !form.riego.trim() ||
      !form.iluminacion.trim()
    ) {
      setAlerta(
        "Completa los campos. El precio debe ser mayor que cero y el stock no puede ser negativo.",
      );
      return;
    }
    try {
      const categoriaId = categorias.find(
        (c) => c.nombre === form.categoria,
      )?.id;
      if (!categoriaId) {
        setAlerta("Selecciona una categoría válida.");
        return;
      }
      const datosPlanta = {
        nombre: form.nombre,
        precio: form.precio,
        imagen: form.imagen,
        categoriaId,
        descripcion: form.descripcion,
        stock: form.stock,
        riego: form.riego,
        iluminacion: form.iluminacion,
        ubicacion: form.ubicacion,
        frecuencia: form.frecuencia,
        recomendaciones: form.recomendaciones,
      };
      if (editando) {
        const actualizado = await api<Producto>(`/plantas/${editando.id}`, {
          method: "PATCH",
          body: JSON.stringify(datosPlanta),
        });
        setPlantas((prev) =>
          prev.map((p) => (p.id === editando.id ? actualizado : p)),
        );
      } else {
        const creado = await api<Producto>("/plantas", {
          method: "POST",
          body: JSON.stringify(datosPlanta),
        });
        setPlantas((prev) => [...prev, creado]);
      }
      setAlerta("Planta guardada en la base de datos.");
    } catch (error) {
      setAlerta(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la planta.",
      );
      return;
    }
    setModalPlanta(false);
  }
  async function eliminarPlanta(id: number) {
    if (!confirm("¿Deseas eliminar esta planta?")) return;
    const anteriores = plantas;
    setPlantas((prev) => prev.filter((p) => p.id !== id));
    try {
      await api(`/plantas/${id}`, { method: "DELETE" });
      setAlerta("Planta eliminada correctamente.");
    } catch (e) {
      setPlantas(anteriores);
      setAlerta(e instanceof Error ? e.message : "No se pudo eliminar la planta. Se restauró en la lista.");
    }
  }
  function abrirNuevaCategoria() {
    setCategoriaEditando(null);
    setNombreCategoria("");
    setDescCategoria("");
    setModalCategoria(true);
  }
  function editarCategoria(categoria: Categoria) {
    setCategoriaEditando(categoria);
    setNombreCategoria(categoria.nombre);
    setDescCategoria(categoria.descripcion);
    setModalCategoria(true);
  }
  async function guardarCategoria(e: React.FormEvent) {
    e.preventDefault();
    if (!nombreCategoria.trim()) {
      setAlerta("El nombre de la categoría es obligatorio.");
      return;
    }
    try {
      if (categoriaEditando) {
        const actualizado = await api<Categoria>(
          `/categorias/${categoriaEditando.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              nombre: nombreCategoria,
              descripcion: descCategoria,
            }),
          },
        );
        setCategorias((prev) =>
          prev.map((c) => (c.id === categoriaEditando.id ? actualizado : c)),
        );
      } else {
        const creada = await api<Categoria>("/categorias", {
          method: "POST",
          body: JSON.stringify({
            nombre: nombreCategoria,
            descripcion: descCategoria,
          }),
        });
        setCategorias((prev) => [...prev, creada]);
      }
      setModalCategoria(false);
      setNombreCategoria("");
      setDescCategoria("");
      setCategoriaEditando(null);
      setAlerta("Categoría guardada en la base de datos.");
    } catch (error) {
      setAlerta(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la categoría.",
      );
    }
  }
  async function desactivarCategoria(id: number) {
    const categoria = categorias.find((c) => c.id === id);
    if (!categoria) return;
    if (plantasActivas.some((p) => p.categoria === categoria.nombre)) {
      setAlerta("No puedes eliminar esta categoría mientras tenga plantas activas. Primero cambia esas plantas de categoría o elimínalas.");
      return;
    }
    if (!confirm("¿Deseas eliminar esta categoría? ")) return;
    const anteriores = categorias;
    setCategorias((prev) => prev.filter((c) => c.id !== id));
    try {
      await api(`/categorias/${id}`, { method: "DELETE" });
      setAlerta("Categoría eliminada correctamente.");
    } catch (e) {
      setCategorias(anteriores);
      setAlerta(e instanceof Error ? e.message : "No se pudo eliminar la categoría. Se restauró en la lista.");
    }
  }
  async function cargarDatosAdmin() {
    try {
      const [ps, cs, us, rs, todasLasPlantas] = await Promise.all([
        api<
          Array<{
            id: number;
            fechaPedido: string;
            estado: string;
            total: number;
            cliente?: { usuario?: { nombre: string; correo: string } };
            detalles?: Array<{
              id: number;
              idPlanta: number;
              cantidad: number;
              precioUnitario: number;
              subtotal: number;
              planta?: { nombre: string };
            }>;
          }>
        >("/pedidos"),
        api<
          Array<{
            id: number;
            telefono?: string | null;
            usuario?: { nombre: string; correo: string };
          }>
        >("/clientes"),
        api<UsuarioAdmin[]>("/usuarios"),
        api<RolAdmin[]>("/roles"),
        api<Producto[]>("/plantas"),
      ]);
      setPlantas(todasLasPlantas.map((p) => ({ ...p, imagen: p.imagen || "" })));
      setPedidos(
        ps.map((p) => ({
          id: p.id,
          cliente: p.cliente?.usuario?.nombre || "Cliente registrado",
          fecha: new Date(p.fechaPedido).toISOString().slice(0, 10),
          estado: p.estado,
          total: Number(p.total),
          detalles: (p.detalles || []).map((d) => ({
            id: d.id,
            nombre: d.planta?.nombre || `Planta #${d.idPlanta}`,
            cantidad: Number(d.cantidad),
            precioUnitario: Number(d.precioUnitario),
            subtotal: Number(d.subtotal),
          })),
        })),
      );
      setClientes(
        cs.map((c) => ({
          id: c.id,
          nombre: c.usuario?.nombre || "Cliente",
          correo: c.usuario?.correo || "",
          telefono: c.telefono || "",
        })),
      );
      setUsuarios(us);
      setRoles(rs);
    } catch (error) {
      setAlerta(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar los datos administrativos.",
      );
    }
  }

  async function cambiarRolUsuario(id: number, idRol: number) {
    try {
      const actualizado = await api<UsuarioAdmin>(`/usuarios/${id}/rol`, {
        method: "PATCH",
        body: JSON.stringify({ idRol }),
      });
      setUsuarios((prev) => prev.map((u) => (u.id === id ? actualizado : u)));
      setAlerta(
        `Rol de ${actualizado.nombre} actualizado a ${actualizado.rol?.nombre || "nuevo rol"}. Cierra e inicia sesión nuevamente para cargar los permisos del nuevo rol.`,
      );
    } catch (e) {
      setAlerta(e instanceof Error ? e.message : "No se pudo cambiar el rol.");
      throw e;
    }
  }

  async function finalizarPedido() {
    if (!items.length) return;
    if (usuarioActual?.rol === "admin") {
      setAlerta("El administrador no realiza compras. Usa una cuenta de cliente para hacer pedidos.");
      return;
    }
    if (!usuarioActual?.clienteId) {
      setAuthOpen(true);
      setAlerta(
        "Inicia sesión con una cuenta de cliente para realizar el pedido.",
      );
      return;
    }
    try {
      const pedido = await api<{
        id: number;
        fechaPedido: string;
        estado: string;
        total: number;
      }>("/pedidos", {
        method: "POST",
        body: JSON.stringify({
          clienteId: usuarioActual?.clienteId,
          items: items.map((item) => ({
            plantaId: item.id,
            cantidad: item.cantidad,
          })),
        }),
      });
      await api("/carritos", { method: "DELETE" }).catch(() => {});
      const nuevo: Pedido = {
        id: pedido.id,
        cliente: "Cliente registrado",
        fecha: new Date(pedido.fechaPedido).toISOString().slice(0, 10),
        estado: pedido.estado,
        total: Number(pedido.total),
      };
      setPedidos((prev) => [nuevo, ...prev]);
      limpiarCarrito();
      closeCart();
      setVista("tienda");
      //setAlerta(`Pedido #${nuevo.id} registrado correctamente.`);
      setAlerta(`Pedido registrado correctamente.`);
    } catch (error) {
      setAlerta(
        error instanceof Error
          ? error.message
          : "No se pudo registrar el pedido.",
      );
    }
  }
  async function cambiarEstadoPedido(id: number, estado: string) {
    try {
      const actualizado = await api<{ estado: string }>(`/pedidos/${id}/estado`, {
        method: "PATCH",
        body: JSON.stringify({ estado }),
      });
      setPedidos((prev) => prev.map((p) => p.id === id ? { ...p, estado: actualizado.estado } : p));
      setAlerta(`Pedido #${id}: estado actualizado a ${actualizado.estado}.`);
    } catch (e) {
      setAlerta(e instanceof Error ? e.message : "No se pudo actualizar el pedido.");
    }
  }

  async function abrirVisorPdf(ruta: string, nombre: string) {
    const ventana = window.open("about:blank", "_blank");
    if (!ventana) {
      setAlerta(
        "El navegador bloqueó la nueva pestaña. Permite las ventanas emergentes para PlantiHome e inténtalo nuevamente.",
      );
      return;
    }
    ventana.document.title = "Generando PDF...";
    ventana.document.body.innerHTML =
      "<p style='font-family:Arial,sans-serif;padding:24px'>Generando documento PDF...</p>";
    setPdfCargando(true);
    try {
      const response = await fetch(`${API_URL}${ruta}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!response.ok)
        throw new Error(
          "No se pudo generar el PDF.",
        );
      const blob = await response.blob();
      if (blob.type && !blob.type.includes("pdf"))
        throw new Error("El servidor no devolvió un documento PDF válido.");
      const url = URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" }),
      );
      const nombreSeguro = nombre.replace(/[<>\"']/g, "");
      ventana.document.open();
      ventana.document.write(`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${nombreSeguro}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#e8eee9;font-family:Arial,sans-serif;color:#183329}
header{height:64px;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 22px;box-shadow:0 1px 5px #0002;gap:16px}
.nombre{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
a{background:#087443;color:#fff;text-decoration:none;padding:11px 17px;border-radius:8px;font-size:14px;font-weight:700;white-space:nowrap}
main{height:calc(100vh - 64px);padding:12px}iframe{width:100%;height:100%;border:0;background:#fff;border-radius:6px}
@media(max-width:600px){header{padding:0 10px}.nombre{font-size:13px}a{padding:10px;font-size:12px}main{padding:5px}}
</style></head>
<body><header><div class="nombre">${nombreSeguro}</div><a href="${url}" download="${nombreSeguro}">Descargar PDF</a></header><main><iframe title="${nombreSeguro}" src="${url}"></iframe></main></body></html>`);
      ventana.document.close();
    } catch (e) {
      ventana.close();
      setAlerta(e instanceof Error ? e.message : "Error al generar el PDF");
    } finally {
      setPdfCargando(false);
    }
  }
  async function imprimirReporte() {
    await abrirVisorPdf("/reportes/ventas.pdf", "reporte-pedidos.pdf");
  }
  async function imprimirPedido(id: number) {
    await abrirVisorPdf(`/reportes/pedido/${id}.pdf`, `pedido-${id}.pdf`);
  }

  async function cerrarSesion() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      /* Se cierra también si el token expiró o el servidor no responde. */
    }
    localStorage.removeItem("plantihome_token");
    setUsuarioActual(null);
    setPanelUsuario(false);
    setVista("tienda");
  }

  return (
    <div className="min-h-screen bg-[#f7faf7] text-slate-900">
      {alerta && (
        <div className="fixed right-5 top-5 z-[60] max-w-md rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xl">
          <div className="flex items-start gap-3">
            <span>{alerta}</span>
            <button
              onClick={() => setAlerta("")}
              className="font-bold text-slate-400"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      {vista === "tienda" &&
      usuarioActual &&
      usuarioActual.rol !== "admin" &&
      panelUsuario ? (
        <UserPanel
          role={usuarioActual.rol}
          usuario={usuarioActual}
          nombre={usuarioActual.nombre}
          onVolverTienda={() => setPanelUsuario(false)}
          onLogout={cerrarSesion}
        />
      ) : vista === "tienda" ? (
        <>
          <Header
            onPanel={() => {
              if (!usuarioActual) setAuthOpen(true);
              else if (usuarioActual.rol === "admin") setVista("dashboard");
              else setPanelUsuario(true);
            }}
            panelLabel={usuarioActual ? "Mi panel" : "Iniciar sesión"}
            showCart={usuarioActual?.rol !== "admin"}
          />
          <StoreHome
            busqueda={busqueda}
            setBusqueda={setBusqueda}
            filtroCategoria={filtroCategoria}
            setFiltroCategoria={setFiltroCategoria}
            categorias={categorias}
            plantasFiltradas={plantasFiltradas}
            plantas={plantasActivas}
          />
        </>
      ) : (
        <AdminPanel
          vista={vista}
          setVista={setVista}
          titulo={titulo}
          alerta={alerta}
          setAlerta={setAlerta}
          plantas={plantas}
          plantasActivas={plantasActivas}
          categorias={categorias}
          pedidos={pedidos}
          clientes={clientes}
          totalStock={totalStock}
          totalVentas={totalVentas}
          onNuevaPlanta={abrirNuevaPlanta}
          onEditarPlanta={editarPlanta}
          onEliminarPlanta={eliminarPlanta}
          onNuevaCategoria={abrirNuevaCategoria}
          onEditarCategoria={editarCategoria}
          onDesactivarCategoria={desactivarCategoria}
          onCambiarEstadoPedido={cambiarEstadoPedido}
          onImprimir={imprimirReporte}
          onImprimirPedido={imprimirPedido}
          onPerfilGuardado={() =>
            setAlerta("Datos del perfil guardados.")
          }
          usuarioActual={usuarioActual}
          usuarios={usuarios}
          roles={roles}
          onCambiarRol={cambiarRolUsuario}
          onVolverTienda={() => setVista("tienda")}
          onLogout={cerrarSesion}
        />
      )}

      <PlantModal
        open={modalPlanta}
        editando={editando}
        form={form}
        setForm={setForm}
        categorias={categorias}
        onClose={() => setModalPlanta(false)}
        onSubmit={guardarPlanta}
      />
      <CategoryModal
        open={modalCategoria}
        editando={categoriaEditando}
        nombre={nombreCategoria}
        descripcion={descCategoria}
        setNombre={setNombreCategoria}
        setDescripcion={setDescCategoria}
        onClose={() => setModalCategoria(false)}
        onSubmit={guardarCategoria}
      />
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLogin={(usuario) => {
          setUsuarioActual(usuario);
          closeCart();
          if (usuario.rol !== "admin") {
            setAuthOpen(false);
            setPanelUsuario(true);
            setVista("tienda");
            setAlerta(
              usuario.rol === "vendedor"
                ? "Sesión de vendedor iniciada."
                : "Sesión de cliente iniciada. Ya puedes realizar pedidos desde el carrito.",
            );
            return;
          }
          void cargarDatosAdmin();
          setVista("dashboard");
        }}
      />
      <Cart onFinalizarPedido={finalizarPedido} />
      {pdfCargando && (
        <div className="fixed right-5 top-5 z-[80] rounded-xl bg-white px-5 py-3 text-sm font-semibold shadow-xl">
          Generando PDF en una nueva pestaña...
        </div>
      )}
      {vista === "tienda" && usuarioActual?.rol !== "admin" && items.length > 0 && (
        <div className="fixed bottom-5 left-5 z-10 rounded-full bg-white px-4 py-3 text-sm font-semibold shadow-lg">
          Carrito: {items.length} producto(s) · {dinero(subtotal)}{" "}
          <button
            className="ml-2 text-emerald-700 underline"
            onClick={finalizarPedido}
          >
            pedido
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Contenido />
    </CartProvider>
  );
}
