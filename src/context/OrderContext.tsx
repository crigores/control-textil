'use client';

import {
  createContext,
  useReducer,
  useCallback,
  useMemo,
  useEffect,
  type ReactNode,
} from 'react'
import type { Order, OrderAction, OrderState, OrderFormData, OrderStatus } from '../types'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateId } from '../utils/helpers'
import { STORAGE_KEY, STATUS_TRANSITIONS } from '../utils/constants'

// ============================================================
// Buena práctica: Separar contextos de Estado y Dispatch
// Esto evita re-renders innecesarios. Los componentes que solo
// leen datos no se re-renderizan cuando cambian los dispatchers,
// y viceversa.
// ============================================================

/** Contexto para leer el estado */
interface OrderStateContextType {
  orders: Order[]
  isLoaded: boolean
}

/** Contexto para las acciones (dispatch) */
interface OrderDispatchContextType {
  addOrder: (data: OrderFormData) => Order
  updateOrder: (id: string, data: Partial<OrderFormData>) => void
  deleteOrder: (id: string) => void
  getOrderById: (id: string) => Order | undefined
  changeStatus: (id: string, newStatus: OrderStatus) => boolean
}

export const OrderStateContext = createContext<OrderStateContextType | null>(null)
export const OrderDispatchContext = createContext<OrderDispatchContextType | null>(null)

// ============================================================
// Reducer: función pura que maneja todas las transiciones de estado
// ============================================================

function orderReducer(state: OrderState, action: OrderAction): OrderState {
  switch (action.type) {
    case 'SET_ORDERS':
      return { ...state, orders: action.payload, isLoaded: true }

    case 'ADD_ORDER':
      return { ...state, orders: [action.payload, ...state.orders] }

    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.id === action.payload.id ? action.payload : order
        ),
      }

    case 'DELETE_ORDER':
      return {
        ...state,
        orders: state.orders.filter((order) => order.id !== action.payload),
      }

    default:
      return state
  }
}

// ============================================================
// Provider
// ============================================================

const initialState: OrderState = {
  orders: [],
  isLoaded: false,
}

interface OrderProviderProps {
  children: ReactNode
}

export function OrderProvider({ children }: OrderProviderProps) {
  const [state, dispatch] = useReducer(orderReducer, initialState)
  const [storedOrders, setStoredOrders] = useLocalStorage<Order[]>(STORAGE_KEY, [])

  // Cargar datos de localStorage al montar el componente
  useEffect(() => {
    dispatch({ type: 'SET_ORDERS', payload: storedOrders })
    // Solo se ejecuta al montar: storedOrders es el valor inicial de localStorage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Persistir en localStorage cada vez que cambian las órdenes
  useEffect(() => {
    if (state.isLoaded) {
      setStoredOrders(state.orders)
    }
  }, [state.orders, state.isLoaded, setStoredOrders])

  // ============================================================
  // useCallback: Funciones estables que no causan re-renders
  // en componentes hijos que las reciban como props
  // ============================================================

  const addOrder = useCallback(
    (data: OrderFormData): Order => {
      const now = new Date().toISOString()
      const newOrder: Order = {
        ...data,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
      }
      dispatch({ type: 'ADD_ORDER', payload: newOrder })
      return newOrder
    },
    []
  )

  const updateOrder = useCallback(
    (id: string, data: Partial<OrderFormData>) => {
      const existingOrder = state.orders.find((o) => o.id === id)
      if (!existingOrder) return

      const updatedOrder: Order = {
        ...existingOrder,
        ...data,
        updatedAt: new Date().toISOString(),
      }
      dispatch({ type: 'UPDATE_ORDER', payload: updatedOrder })
    },
    [state.orders]
  )

  const deleteOrder = useCallback((id: string) => {
    dispatch({ type: 'DELETE_ORDER', payload: id })
  }, [])

  const getOrderById = useCallback(
    (id: string): Order | undefined => {
      return state.orders.find((order) => order.id === id)
    },
    [state.orders]
  )

  /**
   * Cambia el estado de una orden validando que la transición sea permitida.
   * Retorna true si el cambio fue exitoso, false si la transición no es válida.
   */
  const changeStatus = useCallback(
    (id: string, newStatus: OrderStatus): boolean => {
      const existingOrder = state.orders.find((o) => o.id === id)
      if (!existingOrder) return false

      // Validar que la transición es permitida
      const allowedTransitions = STATUS_TRANSITIONS[existingOrder.status]
      if (!allowedTransitions.includes(newStatus)) return false

      const updatedOrder: Order = {
        ...existingOrder,
        status: newStatus,
        updatedAt: new Date().toISOString(),
      }
      dispatch({ type: 'UPDATE_ORDER', payload: updatedOrder })
      return true
    },
    [state.orders]
  )

  // ============================================================
  // useMemo: Los valores del contexto se memorizan para evitar
  // que los componentes consumidores se re-rendericen si los
  // valores reales no han cambiado
  // ============================================================

  const stateValue = useMemo<OrderStateContextType>(
    () => ({
      orders: state.orders,
      isLoaded: state.isLoaded,
    }),
    [state.orders, state.isLoaded]
  )

  const dispatchValue = useMemo<OrderDispatchContextType>(
    () => ({
      addOrder,
      updateOrder,
      deleteOrder,
      getOrderById,
      changeStatus,
    }),
    [addOrder, updateOrder, deleteOrder, getOrderById, changeStatus]
  )

  return (
    <OrderStateContext.Provider value={stateValue}>
      <OrderDispatchContext.Provider value={dispatchValue}>
        {children}
      </OrderDispatchContext.Provider>
    </OrderStateContext.Provider>
  )
}
