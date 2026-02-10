// ============================================================
// Funciones utilitarias puras
// Todas son funciones puras sin efectos secundarios
// ============================================================

/**
 * Genera un ID único usando crypto.randomUUID con fallback
 * para navegadores que no lo soporten
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  // Fallback para navegadores antiguos
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
}

/**
 * Formatea una fecha ISO a formato legible en español
 * @example formatDate('2024-01-15') => '15 de enero de 2024'
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/**
 * Formatea una fecha ISO a formato corto
 * @example formatShortDate('2024-01-15') => '15/01/2024'
 */
export function formatShortDate(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

/**
 * Calcula los días restantes hasta la fecha de entrega
 * Retorna número negativo si la fecha ya pasó
 */
export function daysUntilDelivery(deliveryDate: string): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const delivery = new Date(deliveryDate)
  delivery.setHours(0, 0, 0, 0)
  const diff = delivery.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

/**
 * Clasifica la urgencia basada en los días restantes
 */
export function getUrgencyLevel(deliveryDate: string): 'urgent' | 'soon' | 'normal' {
  const days = daysUntilDelivery(deliveryDate)
  if (days <= 1) return 'urgent'
  if (days <= 3) return 'soon'
  return 'normal'
}

/**
 * Utilidad para combinar clases CSS condicionalmente
 * Similar a clsx/classnames pero sin dependencias
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

/**
 * Retorna la fecha de hoy en formato YYYY-MM-DD (para inputs de tipo date)
 */
export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0]
}

/**
 * Calcula el total de unidades a partir de un array de talla/cantidad.
 * @example getTotalUnits([{ size: 'M', quantity: 3 }, { size: 'L', quantity: 2 }]) => 5
 */
export function getTotalUnits(sizeQuantities: { size: string; quantity: number }[]): number {
  return sizeQuantities.reduce((sum, item) => sum + item.quantity, 0)
}

/**
 * Genera un resumen legible de tallas y cantidades.
 * @example formatSizesSummary([{ size: 'S', quantity: 3 }, { size: 'M', quantity: 5 }]) => "3xS, 5xM"
 */
export function formatSizesSummary(sizeQuantities: { size: string; quantity: number }[]): string {
  return sizeQuantities
    .filter((item) => item.quantity > 0)
    .map((item) => `${item.quantity}x${item.size}`)
    .join(', ')
}
