'use client';

import React from "react"

import { useState, useCallback, useRef, useMemo, type FormEvent } from 'react'
import type { OrderFormData, SizeQuantity } from '../types'
import { FABRIC_TYPES, ORDER_STATUSES, WAREHOUSES, SIZES } from '../utils/constants'
import { getTodayISO, getTotalUnits } from '../utils/helpers'
import { Plus, Trash2 } from 'lucide-react'

interface OrderFormProps {
  initialData?: Partial<OrderFormData>
  onSubmit: (data: OrderFormData) => void
  onCancel: () => void
  submitLabel?: string
  isEditing?: boolean
}

/** Genera una entrada de talla vacia por defecto */
function createEmptySizeEntry(): SizeQuantity {
  return { size: 'M', quantity: 1 }
}

/**
 * Formulario reutilizable para crear y editar ordenes.
 *
 * Buenas practicas:
 * - useRef para acceso directo a elementos del formulario
 * - useCallback para handlers del formulario estables
 * - useMemo para valores computados (opciones de los selects)
 * - Validacion en el submit, no en cada keystroke
 * - Soporte multi-talla: una orden puede tener varias tallas con cantidades
 */
export function OrderForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'Crear Orden',
  isEditing = false,
}: OrderFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const clientNameRef = useRef<HTMLInputElement>(null)

  // Estado local del formulario
  const [formData, setFormData] = useState<OrderFormData>({
    clientName: initialData?.clientName ?? '',
    clientPhone: initialData?.clientPhone ?? '',
    fabricType: initialData?.fabricType ?? 'poliester',
    designDescription: initialData?.designDescription ?? '',
    sizeQuantities: initialData?.sizeQuantities?.length
      ? initialData.sizeQuantities
      : [createEmptySizeEntry()],
    orderDate: initialData?.orderDate ?? getTodayISO(),
    deliveryDate: initialData?.deliveryDate ?? '',
    status: initialData?.status ?? 'pendiente',
    warehouse: initialData?.warehouse ?? 'almacen-1',
    notes: initialData?.notes ?? '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  // useMemo: las opciones de los selects no cambian
  const fabricOptions = useMemo(
    () => Object.entries(FABRIC_TYPES).map(([value, label]) => ({ value, label })),
    []
  )

  const statusOptions = useMemo(
    () => Object.entries(ORDER_STATUSES).map(([value, { label }]) => ({ value, label })),
    []
  )

  const warehouseOptions = useMemo(
    () => Object.entries(WAREHOUSES).map(([value, label]) => ({ value, label })),
    []
  )

  // useMemo: total de unidades calculado
  const totalUnits = useMemo(
    () => getTotalUnits(formData.sizeQuantities),
    [formData.sizeQuantities]
  )

  // useCallback: handler generico para cambios en inputs
  const handleChange = useCallback(
    (field: keyof OrderFormData) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value
        setFormData((prev) => ({ ...prev, [field]: value }))
        setErrors((prev) => {
          if (prev[field]) {
            const next = { ...prev }
            delete next[field]
            return next
          }
          return prev
        })
      },
    []
  )

  // ============================================================
  // Handlers para multi-talla
  // ============================================================

  const handleAddSize = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      sizeQuantities: [...prev.sizeQuantities, createEmptySizeEntry()],
    }))
    setErrors((prev) => {
      if (prev.sizeQuantities) {
        const next = { ...prev }
        delete next.sizeQuantities
        return next
      }
      return prev
    })
  }, [])

  const handleRemoveSize = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      sizeQuantities: prev.sizeQuantities.filter((_, i) => i !== index),
    }))
  }, [])

  const handleSizeChange = useCallback(
    (index: number, field: keyof SizeQuantity, value: string | number) => {
      setFormData((prev) => ({
        ...prev,
        sizeQuantities: prev.sizeQuantities.map((item, i) =>
          i === index ? { ...item, [field]: value } : item
        ),
      }))
      setErrors((prev) => {
        if (prev.sizeQuantities) {
          const next = { ...prev }
          delete next.sizeQuantities
          return next
        }
        return prev
      })
    },
    []
  )

  // Validacion del formulario
  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.clientName.trim()) {
      newErrors.clientName = 'El nombre del cliente es requerido'
    }

    if (!formData.designDescription.trim()) {
      newErrors.designDescription = 'La descripcion del diseno es requerida'
    }

    if (!formData.deliveryDate) {
      newErrors.deliveryDate = 'La fecha de entrega es requerida'
    } else if (formData.deliveryDate < formData.orderDate) {
      newErrors.deliveryDate = 'La fecha de entrega no puede ser anterior a la de orden'
    }

    if (formData.sizeQuantities.length === 0) {
      newErrors.sizeQuantities = 'Debes agregar al menos una talla'
    } else {
      const hasInvalidQty = formData.sizeQuantities.some((sq) => sq.quantity < 1)
      if (hasInvalidQty) {
        newErrors.sizeQuantities = 'Todas las cantidades deben ser al menos 1'
      }
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      const firstErrorField = Object.keys(newErrors)[0]
      const element = formRef.current?.querySelector(`[name="${firstErrorField}"]`) as HTMLElement
      element?.focus()
      return false
    }

    return true
  }, [formData])

  // Submit del formulario
  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault()
      if (validate()) {
        onSubmit(formData)
      }
    },
    [formData, validate, onSubmit]
  )

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      {/* Seccion: Datos del Cliente */}
      <fieldset className="flex flex-col gap-4">
        <legend className="text-base font-semibold text-foreground mb-2">
          Datos del Cliente
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="clientName" className="label">
              Nombre del Cliente *
            </label>
            <input
              ref={clientNameRef}
              id="clientName"
              name="clientName"
              type="text"
              value={formData.clientName}
              onChange={handleChange('clientName')}
              className="input-field"
              placeholder="Ej: Maria Gonzalez"
              autoComplete="name"
            />
            {errors.clientName && (
              <p className="text-xs text-destructive" role="alert">{errors.clientName}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="clientPhone" className="label">
              Telefono
            </label>
            <input
              id="clientPhone"
              name="clientPhone"
              type="tel"
              value={formData.clientPhone}
              onChange={handleChange('clientPhone')}
              className="input-field"
              placeholder="Ej: 0412-1234567"
              autoComplete="tel"
            />
          </div>
        </div>
      </fieldset>

      {/* Seccion: Detalles de la Orden */}
      <fieldset className="flex flex-col gap-4">
        <legend className="text-base font-semibold text-foreground mb-2">
          Detalles de la Orden
        </legend>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="designDescription" className="label">
            Descripcion del Diseno *
          </label>
          <textarea
            id="designDescription"
            name="designDescription"
            value={formData.designDescription}
            onChange={handleChange('designDescription')}
            className="input-field min-h-[80px] resize-y"
            placeholder="Describe el diseno requerido para la sublimacion..."
            rows={3}
          />
          {errors.designDescription && (
            <p className="text-xs text-destructive" role="alert">{errors.designDescription}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fabricType" className="label">
            Tipo de Tela
          </label>
          <select
            id="fabricType"
            name="fabricType"
            value={formData.fabricType}
            onChange={handleChange('fabricType') as (e: React.ChangeEvent<HTMLSelectElement>) => void}
            className="input-field max-w-xs"
          >
            {fabricOptions.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </fieldset>

      {/* Seccion: Tallas y Cantidades */}
      <fieldset className="flex flex-col gap-4">
        <legend className="text-base font-semibold text-foreground mb-2">
          Tallas y Cantidades
        </legend>

        <p className="text-xs text-muted-foreground -mt-2">
          Agrega varias tallas para pedidos de equipos o grupos. Ej: un equipo de beisbol con diferentes tallas.
        </p>

        <div className="flex flex-col gap-3">
          {formData.sizeQuantities.map((sq, index) => (
            <div
              key={index}
              className="flex items-end gap-3 rounded-lg border bg-muted/30 p-3"
            >
              <div className="flex flex-col gap-1.5 flex-1 max-w-[140px]">
                <label
                  htmlFor={`size-${index}`}
                  className="text-xs font-medium text-muted-foreground"
                >
                  Talla
                </label>
                <select
                  id={`size-${index}`}
                  value={sq.size}
                  onChange={(e) => handleSizeChange(index, 'size', e.target.value)}
                  className="input-field"
                >
                  {SIZES.map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5 flex-1 max-w-[120px]">
                <label
                  htmlFor={`qty-${index}`}
                  className="text-xs font-medium text-muted-foreground"
                >
                  Cantidad
                </label>
                <input
                  id={`qty-${index}`}
                  type="number"
                  min={1}
                  value={sq.quantity}
                  onChange={(e) => handleSizeChange(index, 'quantity', Math.max(1, Number(e.target.value)))}
                  className="input-field"
                />
              </div>

              {formData.sizeQuantities.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSize(index)}
                  className="btn-ghost p-2 text-destructive hover:bg-destructive/10 shrink-0"
                  aria-label={`Eliminar talla ${sq.size}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {errors.sizeQuantities && (
          <p className="text-xs text-destructive" role="alert">{errors.sizeQuantities}</p>
        )}

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleAddSize}
            className="btn-outline text-xs gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Agregar Talla
          </button>

          <span className="text-sm font-medium text-foreground">
            Total: {totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'}
          </span>
        </div>
      </fieldset>

      {/* Seccion: Fechas y Ubicacion */}
      <fieldset className="flex flex-col gap-4">
        <legend className="text-base font-semibold text-foreground mb-2">
          Fechas y Ubicacion
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="orderDate" className="label">
              Fecha de Orden
            </label>
            <input
              id="orderDate"
              name="orderDate"
              type="date"
              value={formData.orderDate}
              onChange={handleChange('orderDate')}
              className="input-field"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="deliveryDate" className="label">
              Fecha de Entrega *
            </label>
            <input
              id="deliveryDate"
              name="deliveryDate"
              type="date"
              value={formData.deliveryDate}
              onChange={handleChange('deliveryDate')}
              className="input-field"
              min={formData.orderDate}
            />
            {errors.deliveryDate && (
              <p className="text-xs text-destructive" role="alert">{errors.deliveryDate}</p>
            )}
          </div>

          {isEditing && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="status" className="label">
                Estado
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange('status') as (e: React.ChangeEvent<HTMLSelectElement>) => void}
                className="input-field"
              >
                {statusOptions.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="warehouse" className="label">
              Almacen
            </label>
            <select
              id="warehouse"
              name="warehouse"
              value={formData.warehouse}
              onChange={handleChange('warehouse') as (e: React.ChangeEvent<HTMLSelectElement>) => void}
              className="input-field"
            >
              {warehouseOptions.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>

      {/* Notas */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="notes" className="label">
          Notas adicionales
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange('notes')}
          className="input-field min-h-[60px] resize-y"
          placeholder="Observaciones, detalles especiales..."
          rows={2}
        />
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <button type="button" onClick={onCancel} className="btn-outline">
          Cancelar
        </button>
        <button type="submit" className="btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
