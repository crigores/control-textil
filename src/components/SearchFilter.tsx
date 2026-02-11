'use client';

import React from "react"

import { memo, useCallback, useRef } from 'react'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import type { OrderFilters } from '../types'
import { FABRIC_TYPES, ORDER_STATUSES, WAREHOUSES } from '../utils/constants'
import { cn } from '../utils/helpers'

interface SearchFilterProps {
  filters: OrderFilters
  onFilterChange: (filters: OrderFilters) => void
  showFilters: boolean
  onToggleFilters: () => void
  resultCount: number
}

/**
 * Barra de búsqueda y filtros para la lista de órdenes.
 *
 * Buenas prácticas:
 * - useRef para el input de búsqueda (acceso directo al DOM para focus)
 * - useCallback para handlers estables
 * - Componente controlado: el padre maneja el estado de los filtros
 */
function SearchFilterComponent({
  filters,
  onFilterChange,
  showFilters,
  onToggleFilters,
  resultCount,
}: SearchFilterProps) {
  const searchInputRef = useRef<HTMLInputElement>(null)

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onFilterChange({ ...filters, search: e.target.value })
    },
    [filters, onFilterChange]
  )

  const handleClearSearch = useCallback(() => {
    onFilterChange({ ...filters, search: '' })
    // useRef: acceso directo al DOM sin re-render
    searchInputRef.current?.focus()
  }, [filters, onFilterChange])

  const handleStatusChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onFilterChange({
        ...filters,
        status: e.target.value as OrderFilters['status'],
      })
    },
    [filters, onFilterChange]
  )

  const handleWarehouseChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onFilterChange({
        ...filters,
        warehouse: e.target.value as OrderFilters['warehouse'],
      })
    },
    [filters, onFilterChange]
  )

  const handleFabricChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onFilterChange({
        ...filters,
        fabricType: e.target.value as OrderFilters['fabricType'],
      })
    },
    [filters, onFilterChange]
  )

  const hasActiveFilters =
    filters.status !== 'todas' ||
    filters.warehouse !== 'todos' ||
    filters.fabricType !== 'todas'

  return (
    <div className="flex flex-col gap-3">
      {/* Barra de búsqueda */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={searchInputRef}
            type="text"
            value={filters.search}
            onChange={handleSearchChange}
            placeholder="Buscar por cliente, diseño o notas..."
            className="input-field pl-10 pr-10"
            aria-label="Buscar órdenes"
          />
          {filters.search && (
            <button
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm p-0.5 hover:bg-muted transition-colors"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
        <button
          onClick={onToggleFilters}
          className={cn(
            'btn-outline shrink-0',
            hasActiveFilters && 'border-primary text-primary'
          )}
          aria-expanded={showFilters}
          aria-label="Mostrar filtros"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filtros</span>
        </button>
      </div>

      {/* Panel de filtros */}
      {showFilters && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-lg border bg-card p-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-status" className="label">
              Estado
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={handleStatusChange}
              className="input-field"
            >
              <option value="todas">Todos los estados</option>
              {Object.entries(ORDER_STATUSES).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-warehouse" className="label">
              Almacén
            </label>
            <select
              id="filter-warehouse"
              value={filters.warehouse}
              onChange={handleWarehouseChange}
              className="input-field"
            >
              <option value="todos">Todos los almacenes</option>
              {Object.entries(WAREHOUSES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-fabric" className="label">
              Tipo de Tela
            </label>
            <select
              id="filter-fabric"
              value={filters.fabricType}
              onChange={handleFabricChange}
              className="input-field"
            >
              <option value="todas">Todas las telas</option>
              {Object.entries(FABRIC_TYPES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Resultado count */}
      <p className="text-xs text-muted-foreground">
        {resultCount === 1
          ? '1 orden encontrada'
          : `${resultCount} órdenes encontradas`}
      </p>
    </div>
  )
}

export const SearchFilter = memo(SearchFilterComponent)
