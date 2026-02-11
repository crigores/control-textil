import { memo } from 'react'
import type { OrderStatus } from '../types'
import { ORDER_STATUSES } from '../utils/constants'
import { cn } from '../utils/helpers'

interface StatusBadgeProps {
  status: OrderStatus
  className?: string
}

/**
 * Badge visual del estado de una orden.
 * Usa React.memo porque recibe datos primitivos y no cambia frecuentemente.
 */
function StatusBadgeComponent({ status, className }: StatusBadgeProps) {
  const statusInfo = ORDER_STATUSES[status]

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        statusInfo.color,
        className
      )}
    >
      {statusInfo.label}
    </span>
  )
}

export const StatusBadge = memo(StatusBadgeComponent)
