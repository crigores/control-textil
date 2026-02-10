'use client';

import { useState, useEffect } from 'react'

/**
 * Hook para debounce de valores.
 * Útil para evitar búsquedas excesivas mientras el usuario escribe.
 *
 * Buenas prácticas aplicadas:
 * - useEffect con cleanup para limpiar el timeout anterior
 * - Valor por defecto de delay razonable (300ms)
 *
 * @param value - El valor a hacer debounce
 * @param delay - Tiempo de espera en milisegundos
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    // Cleanup: si el valor cambia antes del delay, se cancela el anterior
    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}
