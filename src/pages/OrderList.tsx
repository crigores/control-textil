'use client';

import { useState, useMemo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle, ClipboardList } from 'lucide-react'
import type { OrderFilters } from '../types'
import { useOrderState } from '../hooks/useOrders'
import { useDebounce } from '../hooks/useDebounce'
import { DEFAULT_FILTERS } from '../utils/constants'
import { OrderCard } from '../components/OrderCard'
import { SearchFilter } from '../components/SearchFilter'
import { EmptyState } from '../components/EmptyState'

/**
 * Página de lista de órdenes con búsqueda y filtros.
 *
 * Buenas prácticas:
 * - useMemo para filtrado/ordenamiento pesado
 * - useDebounce para la búsqueda (evita filtrar en cada keystroke)
 * - Estado local solo para los filtros de esta vista
 * - Separación entre datos (contexto) y presentación (componentes)
 */
export function OrderList() {
  const { orders } = useOrderState()
  const [filters, setFilters] = useState<OrderFilters>(DEFAULT_FILTERS)
  const [showFilters, setShowFilters] = useState(false)

  // Debounce de la búsqueda para evitar filtrar en cada tecla
  const debouncedSearch = useDebounce(filters.search, 250)

  // useMemo: filtrado y ordenamiento solo se recalculan cuando
  // las órdenes o los filtros cambian, no en cada render
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Filtro de búsqueda
      if (debouncedSearch) {
        const searchLower = debouncedSearch.toLowerCase()
        const matchesSearch =
          order.clientName.toLowerCase().includes(searchLower) ||
          order.designDescription.toLowerCase().includes(searchLower) ||
          order.notes.toLowerCase().includes(searchLower) ||
          order.clientPhone.toLowerCase().includes(searchLower)
        if (!matchesSearch) return false
      }

      // Filtro de estado
      if (filters.status !== 'todas' && order.status !== filters.status) {
        return false
      }

      // Filtro de almacén
      if (filters.warehouse !== 'todos' && order.warehouse !== filters.warehouse) {
        return false
      }

      // Filtro de tipo de tela
      if (filters.fabricType !== 'todas' && order.fabricType !== filters.fabricType) {
        return false
      }

      return true
    })
    // Ordenar por fecha de entrega más próxima
    .sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime())
  }, [orders, debouncedSearch, filters.status, filters.warehouse, filters.fabricType])

  const handleFilterChange = useCallback((newFilters: OrderFilters) => {
    setFilters(newFilters)
  }, [])

  const handleToggleFilters = useCallback(() => {
    setShowFilters((prev) => !prev)
  }, [])

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Órdenes</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Gestiona todas las órdenes de sublimación
          </p>
        </div>
        <Link to="/ordenes/nueva" className="btn-primary shrink-0">
          <PlusCircle className="h-4 w-4" />
          Nueva Orden
        </Link>
      </div>

      {/* Búsqueda y filtros */}
      <SearchFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        showFilters={showFilters}
        onToggleFilters={handleToggleFilters}
        resultCount={filteredOrders.length}
      />

      {/* Lista de órdenes */}
      {filteredOrders.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<ClipboardList className="h-7 w-7" />}
          title={orders.length === 0 ? 'Sin órdenes todavía' : 'No se encontraron resultados'}
          description={
            orders.length === 0
              ? 'Crea tu primera orden para comenzar a gestionar tus pedidos de sublimación.'
              : 'Intenta cambiar los filtros o el término de búsqueda.'
          }
          action={
            orders.length === 0 ? (
              <Link to="/ordenes/nueva" className="btn-primary">
                <PlusCircle className="h-4 w-4" />
                Crear Primera Orden
              </Link>
            ) : undefined
          }
        />
      )}
    </div>
  )
}
