'use client';

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardList,
  Clock,
  CheckCircle,
  AlertTriangle,
  PlusCircle,
  Package,
  TrendingUp,
  MapPin,
} from 'lucide-react'
import { useOrderState } from '../hooks/useOrders'
import { StatsCard } from '../components/StatsCard'
import { OrderCard } from '../components/OrderCard'
import { EmptyState } from '../components/EmptyState'
import { WAREHOUSES, ORDER_STATUSES } from '../utils/constants'
import { daysUntilDelivery } from '../utils/helpers'

/**
 * Dashboard principal con estadísticas y órdenes recientes.
 *
 * Buenas prácticas:
 * - useMemo para todos los cálculos derivados de las órdenes
 *   (se recalculan solo cuando las órdenes cambian)
 * - Desestructuración de datos computados para una lectura clara
 * - Componentes reutilizables (StatsCard, OrderCard)
 */
export function Dashboard() {
  const { orders } = useOrderState()

  // useMemo: Estadísticas computadas que solo se recalculan
  // cuando el array de órdenes cambia
  const stats = useMemo(() => {
    const activeOrders = orders.filter(
      (o) => o.status !== 'entregada' && o.status !== 'cancelada'
    )

    const overdueOrders = activeOrders.filter(
      (o) => daysUntilDelivery(o.deliveryDate) < 0
    )

    const urgentOrders = activeOrders.filter((o) => {
      const days = daysUntilDelivery(o.deliveryDate)
      return days >= 0 && days <= 2
    })

    const completedThisMonth = orders.filter((o) => {
      if (o.status !== 'entregada') return false
      const now = new Date()
      const updated = new Date(o.updatedAt)
      return (
        updated.getMonth() === now.getMonth() &&
        updated.getFullYear() === now.getFullYear()
      )
    })

    // Distribución por almacén
    const warehouseDistribution = activeOrders.reduce(
      (acc, order) => {
        acc[order.warehouse] = (acc[order.warehouse] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    // Distribución por estado
    const statusDistribution = orders.reduce(
      (acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: orders.length,
      active: activeOrders.length,
      overdue: overdueOrders.length,
      urgent: urgentOrders.length,
      completedThisMonth: completedThisMonth.length,
      warehouseDistribution,
      statusDistribution,
    }
  }, [orders])

  // useMemo: Órdenes recientes y urgentes
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6)
  }, [orders])

  const urgentOrdersList = useMemo(() => {
    return orders
      .filter((o) => {
        if (o.status === 'entregada' || o.status === 'cancelada') return false
        return daysUntilDelivery(o.deliveryDate) <= 2
      })
      .sort((a, b) => daysUntilDelivery(a.deliveryDate) - daysUntilDelivery(b.deliveryDate))
      .slice(0, 4)
  }, [orders])

  if (orders.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Panel Principal</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Bienvenida al sistema de control de órdenes
          </p>
        </div>
        <EmptyState
          icon={<Package className="h-7 w-7" />}
          title="Comienza registrando tu primera orden"
          description="El panel mostrará estadísticas y resúmenes cuando tengas órdenes registradas."
          action={
            <Link to="/ordenes/nueva" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Crear Primera Orden
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Panel Principal</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Resumen general de órdenes de sublimación
          </p>
        </div>
        <Link to="/ordenes/nueva" className="btn-primary shrink-0">
          <PlusCircle className="h-4 w-4" />
          Nueva Orden
        </Link>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Órdenes Activas"
          value={stats.active}
          icon={<ClipboardList className="h-5 w-5" />}
          description={`${stats.total} total registradas`}
        />
        <StatsCard
          title="Entregas Próximas"
          value={stats.urgent}
          icon={<Clock className="h-5 w-5" />}
          description="En los próximos 2 días"
        />
        <StatsCard
          title="Con Retraso"
          value={stats.overdue}
          icon={<AlertTriangle className="h-5 w-5" />}
          description="Requieren atención"
          className={stats.overdue > 0 ? 'border-destructive/30' : ''}
        />
        <StatsCard
          title="Completadas (mes)"
          value={stats.completedThisMonth}
          icon={<TrendingUp className="h-5 w-5" />}
          description="Entregadas este mes"
        />
      </div>

      {/* Secciones de contenido */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Distribución por almacén */}
        <section className="card p-5">
          <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            Por Almacén
          </h2>
          <div className="flex flex-col gap-3">
            {Object.entries(WAREHOUSES).map(([key, label]) => {
              const count = stats.warehouseDistribution[key] || 0
              const percentage = stats.active > 0 ? (count / stats.active) * 100 : 0
              return (
                <div key={key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground">{label}</span>
                    <span className="font-medium text-foreground">{count}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Distribución por estado */}
        <section className="card p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-primary" />
            Por Estado
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(ORDER_STATUSES).map(([key, { label, color }]) => {
              const count = stats.statusDistribution[key] || 0
              return (
                <div key={key} className="flex items-center gap-2.5 rounded-lg border p-3">
                  <span className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold ${color}`}>
                    {count}
                  </span>
                  <span className="text-sm text-foreground">{label}</span>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {/* Órdenes urgentes */}
      {urgentOrdersList.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Entregas Urgentes
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {urgentOrdersList.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        </section>
      )}

      {/* Órdenes recientes */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-foreground">Órdenes Recientes</h2>
          <Link to="/ordenes" className="text-sm font-medium text-primary hover:underline">
            Ver todas
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {recentOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      </section>
    </div>
  )
}
