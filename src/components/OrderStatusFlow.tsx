'use client';

import { memo, useCallback, useState, useMemo } from 'react'
import {
  ChevronRight,
  Play,
  Flame,
  CheckCircle2,
  PackageCheck,
  XCircle,
  RotateCcw,
  Clock,
} from 'lucide-react'
import type { Order, OrderStatus } from '../types'
import {
  ORDER_STATUSES,
  STATUS_TRANSITIONS,
  STATUS_ACTION_LABELS,
} from '../utils/constants'
import { useOrderActions } from '../hooks/useOrders'
import { cn } from '../utils/helpers'

// ============================================================
// Mapa de iconos por estado - definido fuera del componente
// para evitar recreaciones en cada render
// ============================================================
const STATUS_ICONS: Record<OrderStatus, typeof Clock> = {
  pendiente: Clock,
  'en-proceso': Play,
  sublimando: Flame,
  terminada: CheckCircle2,
  entregada: PackageCheck,
  cancelada: XCircle,
}

/** Estilos de botones de accion segun el estado destino */
const ACTION_BUTTON_STYLES: Record<OrderStatus, string> = {
  pendiente: 'border-warning/40 text-foreground hover:bg-warning/10',
  'en-proceso': 'border-accent/40 text-accent hover:bg-accent/10',
  sublimando: 'border-primary/40 text-primary hover:bg-primary/10',
  terminada: 'border-success/40 text-success hover:bg-success/10',
  entregada: 'border-success/40 bg-success/10 text-success hover:bg-success/20',
  cancelada: 'border-destructive/40 text-destructive hover:bg-destructive/10',
}

// ============================================================
// Componente: Linea de progreso visual del flujo de estados
// ============================================================

const FLOW_STEPS: OrderStatus[] = [
  'pendiente',
  'en-proceso',
  'sublimando',
  'terminada',
  'entregada',
]

function getStepIndex(status: OrderStatus): number {
  if (status === 'cancelada') return -1
  return FLOW_STEPS.indexOf(status)
}

interface StatusStepProps {
  step: OrderStatus
  currentStatus: OrderStatus
  index: number
}

const StatusStep = memo(function StatusStep({
  step,
  currentStatus,
  index,
}: StatusStepProps) {
  const currentIndex = getStepIndex(currentStatus)
  const isCurrent = step === currentStatus
  const isCompleted = currentStatus !== 'cancelada' && index < currentIndex
  const isCancelled = currentStatus === 'cancelada'
  const Icon = STATUS_ICONS[step]

  return (
    <div className="flex flex-col items-center gap-1.5 relative">
      <div
        className={cn(
          'flex items-center justify-center h-9 w-9 rounded-full border-2 transition-all',
          isCancelled && 'border-muted bg-muted/50',
          isCompleted && 'border-success bg-success text-success-foreground',
          isCurrent && !isCancelled && `border-current ${ORDER_STATUSES[step].color}`,
          !isCompleted && !isCurrent && !isCancelled && 'border-muted bg-card text-muted-foreground'
        )}
      >
        {isCompleted ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
      </div>
      <span
        className={cn(
          'text-[10px] font-medium text-center leading-tight max-w-[60px]',
          isCurrent && !isCancelled && 'text-foreground font-semibold',
          isCompleted && 'text-success',
          !isCompleted && !isCurrent && 'text-muted-foreground',
          isCancelled && 'text-muted-foreground'
        )}
      >
        {ORDER_STATUSES[step].label}
      </span>
    </div>
  )
})

const StepConnector = memo(function StepConnector({
  isCompleted,
}: {
  isCompleted: boolean
}) {
  return (
    <div className="flex items-center pb-5 flex-1">
      <div
        className={cn(
          'h-0.5 w-full transition-all duration-300',
          isCompleted ? 'bg-success' : 'bg-muted'
        )}
      />
    </div>
  )
})

// ============================================================
// Componente principal: OrderStatusFlow
// ============================================================

interface OrderStatusFlowProps {
  order: Order
  /** Modo compacto para tarjetas (solo botones de accion rapida) */
  compact?: boolean
}

function OrderStatusFlowComponent({ order, compact = false }: OrderStatusFlowProps) {
  const { changeStatus } = useOrderActions()
  const [confirmingStatus, setConfirmingStatus] = useState<OrderStatus | null>(null)

  const availableTransitions = useMemo(
    () => STATUS_TRANSITIONS[order.status],
    [order.status]
  )

  const handleStatusChange = useCallback(
    (newStatus: OrderStatus) => {
      // Para cancelar o retroceder, pedir confirmacion
      if (newStatus === 'cancelada' || getStepIndex(newStatus) < getStepIndex(order.status)) {
        setConfirmingStatus(newStatus)
        return
      }
      changeStatus(order.id, newStatus)
    },
    [order.id, order.status, changeStatus]
  )

  const handleConfirm = useCallback(() => {
    if (confirmingStatus) {
      changeStatus(order.id, confirmingStatus)
      setConfirmingStatus(null)
    }
  }, [order.id, confirmingStatus, changeStatus])

  const handleCancelConfirm = useCallback(() => {
    setConfirmingStatus(null)
  }, [])

  // Separar la accion principal (avanzar) de las secundarias (retroceder/cancelar)
  const { primaryAction, secondaryActions } = useMemo(() => {
    const currentIndex = getStepIndex(order.status)
    let primary: OrderStatus | null = null
    const secondary: OrderStatus[] = []

    for (const transition of availableTransitions) {
      const transitionIndex = getStepIndex(transition)
      // La accion principal es la que avanza en el flujo
      if (transitionIndex > currentIndex && !primary) {
        primary = transition
      } else {
        secondary.push(transition)
      }
    }

    return { primaryAction: primary, secondaryActions: secondary }
  }, [order.status, availableTransitions])

  // Si no hay transiciones (entregada), no mostrar acciones
  if (availableTransitions.length === 0 && compact) {
    return null
  }

  // ============================================================
  // Modo compacto: solo botones de accion rapida en la tarjeta
  // ============================================================
  if (compact) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        {primaryAction && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              handleStatusChange(primaryAction)
            }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
              ACTION_BUTTON_STYLES[primaryAction]
            )}
          >
            {(() => {
              const Icon = STATUS_ICONS[primaryAction]
              return <Icon className="h-3 w-3" />
            })()}
            {STATUS_ACTION_LABELS[primaryAction]}
          </button>
        )}

        {/* Confirmacion inline */}
        {confirmingStatus && (
          <div
            className="flex items-center gap-1.5 animate-fade-in"
            onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
          >
            <span className="text-xs text-muted-foreground">Confirmar?</span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                handleConfirm()
              }}
              className="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium bg-destructive text-destructive-foreground hover:opacity-90"
            >
              Si
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                handleCancelConfirm()
              }}
              className="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium bg-muted text-muted-foreground hover:bg-secondary"
            >
              No
            </button>
          </div>
        )}
      </div>
    )
  }

  // ============================================================
  // Modo completo: linea de progreso + botones de accion
  // ============================================================
  return (
    <section className="card p-5">
      <h2 className="text-base font-semibold text-foreground mb-5 pb-3 border-b">
        Gestionar Estado
      </h2>

      {/* Linea de progreso visual */}
      {order.status !== 'cancelada' ? (
        <div className="flex items-start justify-between mb-6">
          {FLOW_STEPS.map((step, index) => (
            <div key={step} className="contents">
              <StatusStep
                step={step}
                currentStatus={order.status}
                index={index}
              />
              {index < FLOW_STEPS.length - 1 && (
                <StepConnector
                  isCompleted={index < getStepIndex(order.status)}
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-3 mb-6 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
          <XCircle className="h-5 w-5 text-destructive shrink-0" />
          <p className="text-sm text-destructive font-medium">
            Esta orden fue cancelada. Puedes reactivarla volviendola a estado Pendiente.
          </p>
        </div>
      )}

      {/* Estado actual */}
      <div className="flex items-center gap-3 mb-5 p-3 rounded-lg bg-muted/50">
        <span className="text-sm text-muted-foreground">Estado actual:</span>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
            ORDER_STATUSES[order.status].color
          )}
        >
          {(() => {
            const Icon = STATUS_ICONS[order.status]
            return <Icon className="h-3.5 w-3.5" />
          })()}
          {ORDER_STATUSES[order.status].label}
        </span>
      </div>

      {/* Botones de accion */}
      {availableTransitions.length > 0 ? (
        <div className="flex flex-col gap-3">
          {/* Accion principal: avanzar en el flujo */}
          {primaryAction && (
            <button
              type="button"
              onClick={() => handleStatusChange(primaryAction)}
              className={cn(
                'flex items-center justify-center gap-2 w-full rounded-lg border-2 px-4 py-3 text-sm font-semibold transition-all',
                ACTION_BUTTON_STYLES[primaryAction],
                'hover:shadow-sm'
              )}
            >
              {(() => {
                const Icon = STATUS_ICONS[primaryAction]
                return <Icon className="h-4 w-4" />
              })()}
              {STATUS_ACTION_LABELS[primaryAction]}
              <ChevronRight className="h-4 w-4 ml-auto" />
            </button>
          )}

          {/* Acciones secundarias: retroceder o cancelar */}
          {secondaryActions.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {secondaryActions.map((status) => {
                const Icon = status === 'cancelada' ? XCircle : RotateCcw
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleStatusChange(status)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors',
                      ACTION_BUTTON_STYLES[status]
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {STATUS_ACTION_LABELS[status]}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-2">
          Esta orden ya ha sido completada. No hay mas acciones disponibles.
        </p>
      )}

      {/* Dialogo de confirmacion inline */}
      {confirmingStatus && (
        <div className="mt-4 p-4 rounded-lg border border-destructive/30 bg-destructive/5">
          <p className="text-sm text-foreground mb-3">
            {confirmingStatus === 'cancelada'
              ? 'Estas segura de que deseas cancelar esta orden?'
              : `Deseas retroceder el estado a "${ORDER_STATUSES[confirmingStatus].label}"?`}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              className="btn-destructive text-xs px-3 py-1.5"
            >
              {confirmingStatus === 'cancelada' ? 'Si, Cancelar' : 'Si, Retroceder'}
            </button>
            <button
              type="button"
              onClick={handleCancelConfirm}
              className="btn-ghost text-xs px-3 py-1.5"
            >
              No, Mantener
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export const OrderStatusFlow = memo(OrderStatusFlowComponent)
