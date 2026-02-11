'use client';

import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, AlertCircle } from 'lucide-react'
import type { OrderFormData } from '../types'
import { useOrderActions, useOrderState } from '../hooks/useOrders'
import { OrderForm } from '../components/OrderForm'
import { EmptyState } from '../components/EmptyState'

/**
 * Página para editar una orden existente.
 *
 * Buenas prácticas:
 * - useParams de react-router para obtener el ID de la URL
 * - Manejo de caso donde la orden no existe (404)
 * - Reutilización del mismo OrderForm con datos iniciales
 */
export function EditOrder() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { orders } = useOrderState()
  const { updateOrder } = useOrderActions()

  const order = orders.find((o) => o.id === id)

  const handleSubmit = useCallback(
    (data: OrderFormData) => {
      if (!id) return
      updateOrder(id, data)
      navigate(`/ordenes/${id}`)
    },
    [id, updateOrder, navigate]
  )

  const handleCancel = useCallback(() => {
    if (id) {
      navigate(`/ordenes/${id}`)
    } else {
      navigate('/ordenes')
    }
  }, [id, navigate])

  if (!order) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-7 w-7" />}
        title="Orden no encontrada"
        description="La orden que intentas editar no existe o fue eliminada."
        action={
          <button onClick={() => navigate('/ordenes')} className="btn-primary">
            Volver a Órdenes
          </button>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleCancel}
          className="btn-ghost p-2"
          aria-label="Volver al detalle de la orden"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Editar Orden</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Modificar orden de {order.clientName}
          </p>
        </div>
      </div>

      {/* Formulario con datos existentes */}
      <div className="card p-6">
        <OrderForm
          initialData={order}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel="Guardar Cambios"
          isEditing
        />
      </div>
    </div>
  )
}
