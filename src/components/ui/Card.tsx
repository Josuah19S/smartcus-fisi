import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

// Contenedor base de paneles: superficie de alto contraste con borde sutil.
export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={
        'rounded-xl border border-slate-200 bg-white shadow-sm ' +
        'dark:border-slate-700 dark:bg-slate-800/60 ' +
        className
      }
    >
      {children}
    </div>
  )
}

export function CardHeader({
  titulo,
  subtitulo,
  accion,
}: {
  titulo: string
  subtitulo?: string
  accion?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {titulo}
        </h2>
        {subtitulo && (
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {subtitulo}
          </p>
        )}
      </div>
      {accion}
    </div>
  )
}
