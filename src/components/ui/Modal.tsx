import type { ReactNode } from 'react'

interface ModalProps {
  abierto: boolean
  onClose: () => void
  titulo: string
  children: ReactNode
}

// Modal accesible centrado con backdrop. Cierra al pulsar el fondo.
export function Modal({ abierto, onClose, titulo, children }: ModalProps) {
  if (!abierto) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="animate-slide-in w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          {titulo}
        </h3>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}
