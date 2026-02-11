'use client';

import { useContext } from 'react'
import { OrderStateContext, OrderDispatchContext } from '../context/OrderContext'

/**
 * Hook para acceder al estado de las órdenes.
 *
 * Buena práctica:
 * - Separar hooks de lectura (useOrderState) y escritura (useOrderActions)
 * - Un componente que solo lee no se re-renderiza cuando cambian las acciones
 * - Error boundary explícito si se usa fuera del Provider
 */
export function useOrderState() {
  const context = useContext(OrderStateContext)
  if (!context) {
    throw new Error(
      'useOrderState debe usarse dentro de un <OrderProvider>. ' +
      'Asegúrate de que el componente está dentro del árbol del Provider.'
    )
  }
  return context
}

/**
 * Hook para acceder a las acciones de las órdenes.
 */
export function useOrderActions() {
  const context = useContext(OrderDispatchContext)
  if (!context) {
    throw new Error(
      'useOrderActions debe usarse dentro de un <OrderProvider>. ' +
      'Asegúrate de que el componente está dentro del árbol del Provider.'
    )
  }
  return context
}

/**
 * Hook combinado de conveniencia para ambos contextos.
 * Úsalo solo si el componente necesita tanto leer como escribir.
 */
export function useOrders() {
  return {
    ...useOrderState(),
    ...useOrderActions(),
  }
}
