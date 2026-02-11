"use client";

import { memo, useCallback, useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Shirt,
  X,
} from "lucide-react";
import { cn } from "../utils/helpers";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: "/", label: "Panel Principal", icon: LayoutDashboard },
  { to: "/ordenes", label: "Todas las Órdenes", icon: ClipboardList },
  { to: "/ordenes/nueva", label: "Nueva Orden", icon: PlusCircle },
] as const;

/**
 * Sidebar de navegación.
 *
 * Buenas prácticas:
 * - React.memo: evita re-renders si las props no cambian
 * - useRef: para manejar focus trap en móviles
 * - Accesibilidad: nav con aria-label, botón de cerrar para móviles
 */
function SidebarComponent({ isOpen, onClose }: SidebarProps) {
  const sidebarRef = useRef<HTMLElement>(null);

  // Cerrar sidebar con Escape en móvil
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Cerrar sidebar al hacer clic en un enlace (en móvil)
  const handleNavClick = useCallback(() => {
    if (window.innerWidth < 1024) {
      onClose();
    }
  }, [onClose]);

  return (
    <>
      {/* Overlay para móvil */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        ref={sidebarRef}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
        role="navigation"
        aria-label="Menú principal"
      >
        {/* Header del sidebar */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-sidebar-accent">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Shirt className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-sidebar-foreground tracking-tight">
                Control Textil
              </h1>
              <p className="text-xs text-sidebar-foreground/60">
                Control de Órdenes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden rounded-md p-1.5 hover:bg-sidebar-accent transition-colors"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 px-3 py-4">
          <ul className="flex flex-col gap-1" role="list">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === "/"}
                  onClick={handleNavClick}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                    )
                  }
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer del sidebar */}
        <div className="px-4 py-4 border-t border-sidebar-accent">
          <p className="text-xs text-sidebar-foreground/50 text-center">
            {"Control Textil v1.0"}
          </p>
        </div>
      </aside>
    </>
  );
}

// React.memo: El componente solo se re-renderiza si sus props cambian
export const Sidebar = memo(SidebarComponent);
