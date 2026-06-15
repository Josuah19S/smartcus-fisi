import { useEffect } from 'react'
import { useSmartcus } from '../../store/useSmartcus'
import type { Toast, ToastTipo } from '../../types'

const ESTILOS: Record<ToastTipo, { barra: string; etiqueta: string }> = {
  info: { barra: 'bg-electric-500', etiqueta: 'Información' },
  success: { barra: 'bg-emerald-500', etiqueta: 'Operación exitosa' },
  warning: { barra: 'bg-alert-400', etiqueta: 'Advertencia' },
  critical: { barra: 'bg-red-500', etiqueta: 'Alerta crítica' },
}

function ToastItem({ toast }: { toast: Toast }) {
  const { dispatch } = useSmartcus()
  const estilo = ESTILOS[toast.tipo]

  useEffect(() => {
    const id = window.setTimeout(
      () => dispatch({ type: 'DISMISS_TOAST', id: toast.id }),
      toast.tipo === 'critical' ? 7000 : 4500,
    )
    return () => window.clearTimeout(id)
  }, [dispatch, toast.id, toast.tipo])

  return (
    <div className="animate-slide-in flex w-80 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <div className={'w-1.5 shrink-0 ' + estilo.barra} />
      <div className="flex-1 p-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {estilo.etiqueta}
          </p>
          <button
            type="button"
            onClick={() => dispatch({ type: 'DISMISS_TOAST', id: toast.id })}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Cerrar notificación"
          >
            &times;
          </button>
        </div>
        <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
          {toast.titulo}
        </p>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          {toast.mensaje}
        </p>
      </div>
    </div>
  )
}

export function ToastStack() {
  const { state } = useSmartcus()
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
      {state.toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  )
}
