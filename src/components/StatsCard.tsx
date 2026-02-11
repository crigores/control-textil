import { memo, type ReactNode } from 'react'
import { cn } from '../utils/helpers'

interface StatsCardProps {
  title: string
  value: string | number
  icon: ReactNode
  description?: string
  className?: string
}

/**
 * Tarjeta de estadística reutilizable para el dashboard.
 * React.memo evita re-renders innecesarios cuando los stats no cambian.
 */
function StatsCardComponent({ title, value, icon, description, className }: StatsCardProps) {
  return (
    <div className={cn('card p-5', className)}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-bold text-foreground tracking-tight">{value}</p>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
    </div>
  )
}

export const StatsCard = memo(StatsCardComponent)
