'use client';

import React from "react"

import { useState, useCallback, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Edit,
  Trash2,
  User,
  Phone,
  Shirt,
  Palette,
  Calendar,
  Clock,
  MapPin,
  Hash,
  Ruler,
  AlertCircle,
  FileText,
} from 'lucide-react'
import { useOrderState, useOrderActions } from '../hooks/useOrders'
import { StatusBadge } from '../components/StatusBadge'
import { OrderStatusFlow } from '../components/OrderStatusFlow'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { FABRIC_TYPES, WAREHOUSES } from '../utils/constants'
import { formatDate, daysUntilDelivery, cn, getTotalUnits } from '../utils/helpers'

/**
 * Página de detalle de una orden.
 *
 * Buenas prácticas:
 * - useMemo para cálculos derivados del estado
 * - useCallback para handlers de eventos
 * - Estado local solo para el diálogo de confirmación
 * - Diseño de información organizado en secciones
 */
export function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { orders } = useOrderState()
  const { deleteOrder } = useOrderActions()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const order = orders.find((o) => o.id === id)

  // useMemo: cálculos derivados que solo cambian si la orden cambia
  const deliveryInfo = useMemo(() => {
    if (!order) return null
    const days = daysUntilDelivery(order.deliveryDate)
    const isActive = order.status !== 'entregada' && order.status !== 'cancelada'

    return {
      days,
      isOverdue: days < 0 && isActive,
      isUrgent: days <= 1 && days >= 0 && isActive,
      label: isActive
        ? days < 0
          ? `${Math.abs(days)} día(s) de retraso`
          : days === 0
            ? 'Entrega hoy'
            : days === 1
              ? 'Entrega mañana'
              : `${days} días restantes`
        : 'N/A',
    }
  }, [order])

  const handleDelete = useCallback(() => {
    if (!id) return
    deleteOrder(id)
    navigate('/ordenes')
  }, [id, deleteOrder, navigate])

  const handleOpenDelete = useCallback(() => setShowDeleteDialog(true), [])
  const handleCloseDelete = useCallback(() => setShowDeleteDialog(false), [])

  if (!order) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-7 w-7" />}
        title="Orden no encontrada"
        description="La orden que buscas no existe o fue eliminada."
        action={
          <Link to="/ordenes" className="btn-primary">
            Volver a Órdenes
          </Link>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/ordenes"
            className="btn-ghost p-2"
            aria-label="Volver a la lista de órdenes"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                Orden de {order.clientName}
              </h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Creada el {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-12 sm:ml-0">
          <Link to={`/ordenes/${order.id}/editar`} className="btn-outline">
            <Edit className="h-4 w-4" />
            Editar
          </Link>
          <button onClick={handleOpenDelete} className="btn-destructive">
            <Trash2 className="h-4 w-4" />
            Eliminar
          </button>
        </div>
      </div>

      {/* Alerta de urgencia */}
      {deliveryInfo?.isOverdue && (
        <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
          <p className="text-sm text-destructive font-medium">
            Esta orden tiene {Math.abs(deliveryInfo.days)} día(s) de retraso en la entrega.
          </p>
        </div>
      )}
      {deliveryInfo?.isUrgent && (
        <div className="flex items-center gap-3 rounded-lg border border-warning/30 bg-warning/5 p-4">
          <Clock className="h-5 w-5 text-warning shrink-0" />
          <p className="text-sm font-medium" style={{ color: 'hsl(38 90% 35%)' }}>
            {deliveryInfo.label} - Orden urgente.
          </p>
        </div>
      )}

      {/* Gestión de estado del pedido */}
      <OrderStatusFlow order={order} />

      {/* Información detallada */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Datos del Cliente */}
        <section className="card p-5">
          <h2 className="text-base font-semibold text-foreground mb-4 pb-3 border-b">
            Datos del Cliente
          </h2>
          <div className="flex flex-col gap-4">
            <DetailRow icon={<User className="h-4 w-4" />} label="Nombre" value={order.clientName} />
            <DetailRow
              icon={<Phone className="h-4 w-4" />}
              label="Teléfono"
              value={order.clientPhone || 'No registrado'}
            />
          </div>
        </section>

        {/* Detalles de la Orden */}
        <section className="card p-5">
          <h2 className="text-base font-semibold text-foreground mb-4 pb-3 border-b">
            Detalles del Pedido
          </h2>
          <div className="flex flex-col gap-4">
            <DetailRow
              icon={<Shirt className="h-4 w-4" />}
              label="Tipo de Tela"
              value={FABRIC_TYPES[order.fabricType]}
            />
            <DetailRow
              icon={<Hash className="h-4 w-4" />}
              label="Total Unidades"
              value={`${getTotalUnits(order.sizeQuantities)} unidad(es)`}
            />

            {/* Tabla de tallas y cantidades */}
            <div className="flex items-start gap-3">
              <Ruler className="h-4 w-4 text-muted-foreground mt-2 shrink-0" />
              <div className="flex-1">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-2">
                  Tallas
                </span>
                <div className="flex flex-wrap gap-2">
                  {order.sizeQuantities.map((sq, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/50 px-3 py-1.5"
                    >
                      <span className="text-xs font-bold text-foreground">{sq.size}</span>
                      <span className="text-xs text-muted-foreground">x</span>
                      <span className="text-xs font-semibold text-primary">{sq.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Diseño */}
        <section className="card p-5">
          <h2 className="text-base font-semibold text-foreground mb-4 pb-3 border-b">
            Diseño Requerido
          </h2>
          <div className="flex items-start gap-3">
            <Palette className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-sm text-foreground leading-relaxed">{order.designDescription}</p>
          </div>
        </section>

        {/* Fechas y Ubicación */}
        <section className="card p-5">
          <h2 className="text-base font-semibold text-foreground mb-4 pb-3 border-b">
            Fechas y Ubicación
          </h2>
          <div className="flex flex-col gap-4">
            <DetailRow
              icon={<Calendar className="h-4 w-4" />}
              label="Fecha de Orden"
              value={formatDate(order.orderDate)}
            />
            <DetailRow
              icon={<Clock className="h-4 w-4" />}
              label="Fecha de Entrega"
              value={formatDate(order.deliveryDate)}
              valueClassName={cn(
                deliveryInfo?.isOverdue && 'text-destructive font-medium',
                deliveryInfo?.isUrgent && 'font-medium',
                deliveryInfo?.isUrgent && 'text-foreground'
              )}
            />
            <DetailRow
              icon={<MapPin className="h-4 w-4" />}
              label="Almacén"
              value={WAREHOUSES[order.warehouse]}
            />
          </div>
        </section>

        {/* Notas */}
        {order.notes && (
          <section className="card p-5 lg:col-span-2">
            <h2 className="text-base font-semibold text-foreground mb-4 pb-3 border-b">
              Notas Adicionales
            </h2>
            <div className="flex items-start gap-3">
              <FileText className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-sm text-foreground leading-relaxed">{order.notes}</p>
            </div>
          </section>
        )}
      </div>

      {/* Diálogo de confirmación para eliminar */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Eliminar Orden"
        message={`¿Estás segura de que deseas eliminar la orden de ${order.clientName}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        onConfirm={handleDelete}
        onCancel={handleCloseDelete}
        variant="danger"
      />
    </div>
  )
}

// ============================================================
// Subcomponente para filas de detalle
// Se define en el mismo archivo porque es específico de esta página
// ============================================================

interface DetailRowProps {
  icon: React.ReactNode
  label: string
  value: string
  valueClassName?: string
}

function DetailRow({ icon, label, value, valueClassName }: DetailRowProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-muted-foreground shrink-0">{icon}</span>
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide min-w-[100px]">
          {label}
        </span>
        <span className={cn('text-sm text-foreground', valueClassName)}>{value}</span>
      </div>
    </div>
  )
}
