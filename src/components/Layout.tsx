'use client';

import { useState, useCallback } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Sidebar } from '../components/Sidebar'

/**
 * Layout principal de la aplicación.
 *
 * Buenas prácticas:
 * - useCallback para el toggle del sidebar (se pasa como prop a Sidebar)
 * - Outlet de react-router-dom para renderizar las rutas hijas
 * - Layout responsivo: sidebar fijo en desktop, drawer en móvil
 */
export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false)
  }, [])

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header móvil */}
        <header className="flex items-center gap-4 border-b bg-card px-4 py-3 lg:hidden">
          <button
            onClick={handleToggleSidebar}
            className="rounded-md p-2 hover:bg-secondary transition-colors"
            aria-label="Abrir menú de navegación"
          >
            <Menu className="h-5 w-5 text-foreground" />
          </button>
          <h1 className="text-lg font-semibold text-foreground">Control Textil</h1>
        </header>

        {/* Contenido principal */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
