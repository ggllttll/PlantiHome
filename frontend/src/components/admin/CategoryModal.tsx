import type { Categoria } from "./types";

interface CategoryModalProps {
  open: boolean;
  editando: Categoria | null;
  nombre: string;
  descripcion: string;
  setNombre: (value: string) => void;
  setDescripcion: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CategoryModal({ open, editando, nombre, descripcion, setNombre, setDescripcion, onClose, onSubmit }: CategoryModalProps) {
  if (!open) return null;
  const claseInput = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";
  const claseBoton = "rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40";

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/50 p-4">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6">
        <div className="flex justify-between"><h2 className="text-xl font-bold">{editando ? "Editar categoría" : "Nueva categoría"}</h2><button type="button" onClick={onClose}>✕</button></div>
        <label className="block text-sm">Nombre *<input className={claseInput + " mt-1"} value={nombre} onChange={e => setNombre(e.target.value)} required maxLength={60} /></label>
        <label className="block text-sm">Descripción<textarea className={claseInput + " mt-1"} value={descripcion} onChange={e => setDescripcion(e.target.value)} /></label>
        <div className="flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2" onClick={onClose}>Cancelar</button><button className={claseBoton}>Guardar</button></div>
      </form>
    </div>
  );
}
