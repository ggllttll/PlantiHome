import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartShopping, faLeaf, faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useCart } from "../context/CartContext";

interface HeaderProps {
  onPanel: () => void;
  panelLabel?: string;
  showCart?: boolean;
}

export default function Header({ onPanel, panelLabel, showCart = true }: HeaderProps) {
  const { totalItems, openCart } = useCart();
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-emerald-100 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:px-5">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <a href="#inicio" className="flex shrink-0 items-center gap-2 text-xl font-bold text-emerald-800">
          <FontAwesomeIcon icon={faLeaf} />
          <span>PlantiHome</span>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
          <a href="#inicio" className="hover:text-emerald-700">Inicio</a>
          <a href="#plantas" className="hover:text-emerald-700">Plantas</a>
          <a href="#cuidados" className="hover:text-emerald-700">Guía de cuidados</a>
          <a href="#cuidados-por-planta" className="hover:text-emerald-700">Por planta</a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={onPanel}
            className="rounded-lg bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-200 sm:text-sm"
          >
            {panelLabel || "Iniciar sesión"}
          </button>
          {showCart && (
            <button
              onClick={openCart}
              aria-label="Abrir carrito"
              className="relative rounded-lg p-2 text-xl text-emerald-800 hover:bg-emerald-50 sm:text-2xl"
            >
              <FontAwesomeIcon icon={faCartShopping} />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-amber-500 px-1 text-xs font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setMenuAbierto((v) => !v)}
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuAbierto}
            className="rounded-lg p-2 text-xl text-emerald-800 hover:bg-emerald-50 md:hidden"
          >
            <FontAwesomeIcon icon={menuAbierto ? faXmark : faBars} />
          </button>
        </div>
      </div>

      {menuAbierto && (
        <nav className="mx-auto mt-3 grid max-w-6xl gap-1 border-t border-emerald-100 pt-3 text-sm font-semibold text-slate-700 md:hidden">
          {[["#inicio", "Inicio"], ["#plantas", "Plantas"], ["#cuidados", "Guía de cuidados"], ["#cuidados-por-planta", "Cuidados por planta"]].map(([href, label]) => (
            <a key={href} href={href} onClick={() => setMenuAbierto(false)} className="rounded-lg px-3 py-2 hover:bg-emerald-50">
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
