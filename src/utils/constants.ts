import type { FabricType, OrderStatus, WarehouseLocation, Size } from '../types'

// ============================================================
// Constantes de la aplicación
// Se definen como `as const` para inferencia de tipos estricta
// ============================================================

/** Mapa de tipos de tela con sus etiquetas para la UI */
export const FABRIC_TYPES: Record<FabricType, string> = {
  poliester: 'Poliéster',
  algodon: 'Algodón',
  'dry-fit': 'Dry-Fit',
  'franela-deportiva': 'Franela Deportiva',
  lycra: 'Lycra',
  satén: 'Satén',
} as const

/** Mapa de estados con sus etiquetas y colores para la UI */
export const ORDER_STATUSES: Record<OrderStatus, { label: string; color: string }> = {
  pendiente: { label: 'Pendiente', color: 'bg-warning text-warning-foreground' },
  'en-proceso': { label: 'En Proceso', color: 'bg-accent text-accent-foreground' },
  sublimando: { label: 'Sublimando', color: 'bg-primary text-primary-foreground' },
  terminada: { label: 'Terminada', color: 'bg-success text-success-foreground' },
  entregada: { label: 'Entregada', color: 'bg-muted text-muted-foreground' },
  cancelada: { label: 'Cancelada', color: 'bg-destructive text-destructive-foreground' },
} as const

/** Mapa de ubicaciones de almacén */
export const WAREHOUSES: Record<WarehouseLocation, string> = {
  'almacen-1': 'Almacén 1',
  'almacen-2': 'Almacén 2',
  'almacen-3': 'Almacén 3',
} as const

/** Tallas disponibles */
export const SIZES: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

/**
 * Transiciones de estado permitidas: define qué estados
 * puede alcanzar una orden desde su estado actual.
 * Esto modela el flujo real del negocio de sublimación.
 */
export const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pendiente: ['en-proceso', 'cancelada'],
  'en-proceso': ['sublimando', 'pendiente', 'cancelada'],
  sublimando: ['terminada', 'en-proceso', 'cancelada'],
  terminada: ['entregada', 'sublimando'],
  entregada: [],
  cancelada: ['pendiente'],
} as const

/**
 * Etiquetas de las acciones para cada transición de estado.
 * Describe la acción que se ejecuta al cambiar a ese estado.
 */
export const STATUS_ACTION_LABELS: Record<OrderStatus, string> = {
  pendiente: 'Volver a Pendiente',
  'en-proceso': 'Iniciar Proceso',
  sublimando: 'Pasar a Sublimación',
  terminada: 'Marcar Terminada',
  entregada: 'Marcar Entregada',
  cancelada: 'Cancelar Orden',
} as const

/** Clave para localStorage */
export const STORAGE_KEY = 'sublimacion_orders' as const

/** Filtros por defecto */
export const DEFAULT_FILTERS = {
  search: '',
  status: 'todas' as const,
  warehouse: 'todos' as const,
  fabricType: 'todas' as const,
}
