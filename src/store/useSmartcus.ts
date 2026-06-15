import { useContext } from 'react'
import { SmartcusContext } from './context'

// Hook de acceso al estado global. Garantiza el uso dentro del Provider.
export function useSmartcus() {
  const ctx = useContext(SmartcusContext)
  if (!ctx) {
    throw new Error('useSmartcus debe usarse dentro de <SmartcusProvider>')
  }
  return ctx
}
