'use client';

import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type { OrderFormData } from '../types'
import { useOrderActions } from '../hooks/useOrders'
import { OrderForm } from '../components/OrderForm'

/**
 * Página para crear una nueva orden.
 *
 * Buenas prácticas:
 * - useCallback para handlers estables pasados al formulario
 * - Navegación programática después de crear
 * - Separación de responsabilidades: esta página solo orquesta,
 *   el formulario maneja su propio estado local
 */
export function NewOrder() {
  const navigate = useNavigate()
  const { addOrder } = useOrderActions()

  const handleSubmit = useCallback(
    (data: OrderFormData) => {
      const newOrder = addOrder(data)
      navigate(`/ordenes/${newOrder.id}`)
    },
    [addOrder, navigate]
  )

  const handleCancel = useCallback(() => {
    navigate('/ordenes')
  }, [navigate])

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleCancel}
          className="btn-ghost p-2"
          aria-label="Volver a la lista de órdenes"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Nueva Orden</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Registra un nuevo pedido de sublimación
          </p>
        </div>
      </div>

      {/* Formulario */}
      <div className="card p-6">
        <OrderForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel="Crear Orden"
        />
      </div>
    </div>
  )
}
