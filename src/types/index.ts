// ============================================================
// Tipos principales del sistema de órdenes de sublimación
// ============================================================

/** Tipos de tela disponibles para sublimación */
export type FabricType =
  | 'poliester'
  | 'algodon'
  | 'dry-fit'
  | 'franela-deportiva'
  | 'lycra'
  | 'satén'

/** Estados posibles de una orden */
export type OrderStatus =
  | 'pendiente'
  | 'en-proceso'
  | 'sublimando'
  | 'terminada'
  | 'entregada'
  | 'cancelada'

/** Ubicaciones de almacén */
export type WarehouseLocation = 'almacen-1' | 'almacen-2' | 'almacen-3'

/** Tallas disponibles */
export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'

/**
 * Representa una talla con su cantidad.
 * Permite que una sola orden contenga multiples tallas,
 * ideal para pedidos de equipos (ej: beisbol, futbol, etc.)
 */
export interface SizeQuantity {
  size: Size
  quantity: number
}

/** Interfaz principal de una orden */
export interface Order {
  id: string
  clientName: string
  clientPhone: string
  fabricType: FabricType
  designDescription: string
  /** Lista de tallas y cantidades para esta orden */
  sizeQuantities: SizeQuantity[]
  orderDate: string // ISO string
  deliveryDate: string // ISO string
  status: OrderStatus
  warehouse: WarehouseLocation
  notes: string
  createdAt: string // ISO string
  updatedAt: string // ISO string
}

/** Datos del formulario para crear/editar una orden (sin campos auto-generados) */
export type OrderFormData = Omit<Order, 'id' | 'createdAt' | 'updatedAt'>

/** Filtros para la lista de órdenes */
export interface OrderFilters {
  search: string
  status: OrderStatus | 'todas'
  warehouse: WarehouseLocation | 'todos'
  fabricType: FabricType | 'todas'
}

/** Ordenamiento de la lista */
export interface OrderSort {
  field: keyof Pick<Order, 'orderDate' | 'deliveryDate' | 'clientName' | 'status' | 'createdAt'>
  direction: 'asc' | 'desc'
}

// ============================================================
// Tipos del reducer para manejo de estado
// ============================================================

export type OrderAction =
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER'; payload: Order }
  | { type: 'DELETE_ORDER'; payload: string }
  | { type: 'SET_ORDERS'; payload: Order[] }

/** Estado del contexto de órdenes */
export interface OrderState {
  orders: Order[]
  isLoaded: boolean
}
