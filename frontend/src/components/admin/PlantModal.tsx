import type { Producto } from "../../types";
import type { Categoria } from "./types";

interface PlantModalProps {
  open: boolean;
  editando: Producto | null;
  form: Producto;
  setForm: (value: Producto) => void;
  categorias: Categoria[];
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function PlantModal({
  open,
  editando,
  form,
  setForm,
  categorias,
  onClose,
  onSubmit,
}: PlantModalProps) {
  if (!open) return null;
  const claseInput =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";
  const claseBoton =
    "rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40";

  return (
    <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-slate-950/50 p-4">
      <form
        onSubmit={onSubmit}
        className="my-6 w-full max-w-2xl space-y-3 rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex justify-between">
          <h2 className="text-xl font-bold">
            {editando ? "Editar planta" : "Registrar planta"}
          </h2>
          <button type="button" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Nombre *
            <input
              className={claseInput + " mt-1"}
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
              maxLength={80}
            />
          </label>
          <label className="text-sm">
            Precio (Bs) *
            <input
              type="number"
              min="0.01"
              step="0.01"
              className={claseInput + " mt-1"}
              value={form.precio || ""}
              onChange={(e) =>
                setForm({ ...form, precio: Number(e.target.value) })
              }
              required
            />
          </label>
          <label className="text-sm">
            Stock *
            <input
              type="number"
              min="0"
              step="1"
              className={claseInput + " mt-1"}
              value={form.stock}
              onChange={(e) =>
                setForm({ ...form, stock: Number(e.target.value) })
              }
              required
            />
          </label>
          <label className="text-sm sm:col-span-2">
            Categoría
            <select
              className={claseInput + " mt-1"}
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              required
            >
              <option value="">Selecciona una categoría</option>
              {categorias
                .filter((c) => c.activo)
                .map((c) => (
                  <option key={c.id} value={c.nombre}>{c.nombre}</option>
                ))}
            </select>
          </label>
          <label className="text-sm sm:col-span-2">
            Imagen de la planta
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className={claseInput + " mt-1"}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 2 * 1024 * 1024) {
                  alert("La imagen no debe superar 2 MB.");
                  e.currentTarget.value = "";
                  return;
                }
                const reader = new FileReader();
                reader.onload = () =>
                  setForm({ ...form, imagen: String(reader.result) });
                reader.readAsDataURL(file);
              }}
            />
            
            {form.imagen && (
              <img
                src={form.imagen}
                alt="Vista previa"
                className="mt-2 h-24 w-24 rounded-lg object-cover"
              />
            )}
          </label>
          <label className="text-sm sm:col-span-2">
            Descripción *
            <textarea
              className={claseInput + " mt-1"}
              value={form.descripcion}
              onChange={(e) =>
                setForm({ ...form, descripcion: e.target.value })
              }
              required
              maxLength={300}
            />
          </label>
          <label className="text-sm">
            Riego *
            <textarea
              className={claseInput + " mt-1"}
              value={form.riego}
              onChange={(e) => setForm({ ...form, riego: e.target.value })}
              required
            />
          </label>
          <label className="text-sm">
            Iluminación *
            <textarea
              className={claseInput + " mt-1"}
              value={form.iluminacion}
              onChange={(e) =>
                setForm({ ...form, iluminacion: e.target.value })
              }
              required
            />
          </label>
          <label className="text-sm">
            Frecuencia de riego
            <textarea
              className={claseInput + " mt-1"}
              value={form.frecuencia || ""}
              onChange={(e) => setForm({ ...form, frecuencia: e.target.value })}
              placeholder="Ej. Cada 7 a 10 días, según humedad."
            />
          </label>
          <label className="text-sm">
            Ubicación recomendada
            <textarea
              className={claseInput + " mt-1"}
              value={form.ubicacion || ""}
              onChange={(e) => setForm({ ...form, ubicacion: e.target.value })}
              placeholder="Ej. Cerca de una ventana con luz indirecta."
            />
          </label>
          <label className="text-sm sm:col-span-2">
            Recomendaciones adicionales
            <textarea
              className={claseInput + " mt-1"}
              value={form.recomendaciones || ""}
              onChange={(e) => setForm({ ...form, recomendaciones: e.target.value })}
              placeholder="Consejos específicos para esta planta."
            />
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="rounded-lg border px-4 py-2"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button className={claseBoton}>Guardar planta</button>
        </div>
      </form>
    </div>
  );
}
