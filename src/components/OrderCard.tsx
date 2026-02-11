'use client';

import { memo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  MapPin,
  Shirt,
  User,
  ArrowRight,
  Clock,
} from 'lucide-react'
import type { Order } from '../types'
import { StatusBadge } from '../components/StatusBadge'
import { OrderStatusFlow } from '../components/OrderStatusFlow'
import { FABRIC_TYPES, WAREHOUSES } from '../utils/constants'
import { formatShortDate, daysUntilDelivery, cn, formatSizesSummary, getTotalUnits } from '../utils/helpers'

interface OrderCardProps {
  order: Order
}

/**
 * Tarjeta de orden para la vista de lista.
 *
 * Buenas prácticas:
 * - React.memo con comparación por referencia
 * - Contenido semántico y accesible
 * - Link a la vista de detalle
 */
function OrderCardComponent({ order }: OrderCardProps) {
  const days = daysUntilDelivery(order.deliveryDate)
  const isOverdue = days < 0 && order.status !== 'entregada' && order.status !== 'cancelada'
  const isUrgent = days <= 1 && days >= 0 && order.status !== 'entregada' && order.status !== 'cancelada'

  const getDeliveryLabel = useCallback(() => {
    if (order.status === 'entregada' || order.status === 'cancelada') {
      return formatShortDate(order.deliveryDate)
    }
    if (days < 0) return `${Math.abs(days)} día(s) de retraso`
    if (days === 0) return 'Entrega hoy'
    if (days === 1) return 'Entrega mañana'
    return `${days} días restantes`
  }, [order.status, order.deliveryDate, days])

  return (
    <Link
      to={`/ordenes/${order.id}`}
      className={cn(
        'card flex flex-col gap-3 p-4 transition-all hover:shadow-md hover:border-primary/30 group',
        isOverdue && 'border-destructive/40 bg-destructive/5',
        isUrgent && 'border-warning/40 bg-warning/5'
      )}
    >
      {/* Header: Cliente + Estado */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <User className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="font-semibold text-foreground truncate">{order.clientName}</span>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Diseño */}
      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
        {order.designDescription}
      </p>

      {/* Detalles */}
      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Shirt className="h-3.5 w-3.5" />
          <span>{FABRIC_TYPES[order.fabricType]}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          <span>{WAREHOUSES[order.warehouse]}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          <span>{formatShortDate(order.orderDate)}</span>
        </div>
        <div className={cn(
          'flex items-center gap-1.5',
          isOverdue && 'text-destructive font-medium',
          isUrgent && 'text-warning font-medium'
        )}>
          <Clock className="h-3.5 w-3.5" />
          <span>{getDeliveryLabel()}</span>
        </div>
      </div>

      {/* Accion rapida de estado */}
      <div className="pt-2 border-t">
        <div className="flex items-center justify-between gap-2">
          <OrderStatusFlow order={order} compact />
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground" title={formatSizesSummary(order.sizeQuantities)}>
              {getTotalUnits(order.sizeQuantities)} ud. - {formatSizesSummary(order.sizeQuantities)}
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
        </div>
      </div>
    </Link>
  )
}

export const OrderCard = memo(OrderCardComponent)
