'use client';

import { useState, useCallback, useEffect } from 'react'

/**
 * Hook genérico para sincronizar estado con localStorage.
 *
 * Buenas prácticas aplicadas:
 * - useCallback para funciones estables que no causan re-renders innecesarios
 * - Manejo de errores al parsear/escribir localStorage
 * - Serialización/deserialización automática con JSON
 * - Tipo genérico T para reutilización en cualquier tipo de dato
 *
 * @param key - Clave de localStorage
 * @param initialValue - Valor inicial si no hay dato guardado
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  // Lazy initialization: la función se ejecuta solo en el primer render
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  // useCallback: la función de setter es estable entre renders
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((currentValue) => {
        // Soporta tanto valor directo como función updater
        const valueToStore = value instanceof Function ? value(currentValue) : value

        try {
          window.localStorage.setItem(key, JSON.stringify(valueToStore))
        } catch (error) {
          console.error(`Error writing to localStorage key "${key}":`, error)
        }

        return valueToStore
      })
    },
    [key]
  )

  // Sincronizar si la clave cambia desde otra pestaña
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue) as T)
        } catch {
          // Si no se puede parsear, ignorar
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [key])

  return [storedValue, setValue]
}
