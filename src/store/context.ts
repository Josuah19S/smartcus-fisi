// Contexto central de Smartcus FISI: expone el estado global y el
// dispatcher del reducer a toda la aplicación.
import { createContext, type Dispatch } from 'react'
import type { AppState } from '../types'
import type { Accion } from './reducer'

export interface SmartcusContextValue {
  state: AppState
  dispatch: Dispatch<Accion>
  tema: 'dark' | 'light'
  toggleTema: () => void
}

export const SmartcusContext = createContext<SmartcusContextValue | null>(null)
