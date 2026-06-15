import { useEffect, useReducer, useState, type ReactNode } from 'react'
import { construirEstadoInicial } from '../data/infrastructure'
import { reducer } from './reducer'
import { SmartcusContext } from './context'

// Provider raíz: inicializa el estado del Modo Demo, gestiona el tema
// claro/oscuro y mantiene el "latido" de descarga de baterías.
export function SmartcusProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, construirEstadoInicial)
  const [tema, setTema] = useState<'dark' | 'light'>('dark')

  // Aplica la clase de tema al documento.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', tema === 'dark')
  }, [tema])

  // Latido global: descarga progresiva de las baterías de respaldo.
  useEffect(() => {
    const id = window.setInterval(() => dispatch({ type: 'TICK_BATERIA' }), 1000)
    return () => window.clearInterval(id)
  }, [])

  const toggleTema = () => setTema((t) => (t === 'dark' ? 'light' : 'dark'))

  return (
    <SmartcusContext.Provider value={{ state, dispatch, tema, toggleTema }}>
      {children}
    </SmartcusContext.Provider>
  )
}
