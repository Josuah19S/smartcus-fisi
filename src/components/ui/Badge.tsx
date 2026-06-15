import type { ReactNode } from 'react'
import type { EstadoTicket, PrioridadTicket } from '../../types'

type Tono = 'electric' | 'alert' | 'success' | 'danger' | 'neutral'

const TONOS: Record<Tono, string> = {
  electric:
    'bg-electric-50 text-electric-700 ring-electric-600/20 dark:bg-electric-500/15 dark:text-electric-300',
  alert:
    'bg-alert-300/30 text-alert-600 ring-alert-500/30 dark:bg-alert-400/15 dark:text-alert-300',
  success:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300',
  danger:
    'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-300',
  neutral:
    'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700 dark:text-slate-300',
}

export function Badge({
  tono = 'neutral',
  children,
}: {
  tono?: Tono
  children: ReactNode
}) {
  return (
    <span
      className={
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ' +
        TONOS[tono]
      }
    >
      {children}
    </span>
  )
}

export function BadgeEstado({ estado }: { estado: EstadoTicket }) {
  const tono: Tono =
    estado === 'Cerrado' ? 'success' : estado === 'En Atención' ? 'electric' : 'alert'
  return <Badge tono={tono}>{estado}</Badge>
}

export function BadgePrioridad({ prioridad }: { prioridad: PrioridadTicket }) {
  const tono: Tono =
    prioridad === 'Crítica'
      ? 'danger'
      : prioridad === 'Alta'
        ? 'alert'
        : prioridad === 'Media'
          ? 'electric'
          : 'neutral'
  return <Badge tono={tono}>{prioridad}</Badge>
}
