import { useSmartcus } from '../../store/useSmartcus'
import type { Vista } from '../../types'

const VISTAS: Array<{ id: Vista; label: string; descripcion: string }> = [
  { id: 'dashboard', label: 'Estado Público', descripcion: 'Alumnos y docentes' },
  { id: 'reportar', label: 'Reportar Incidencia', descripcion: 'Asistente guiado' },
  { id: 'tickets', label: 'Soporte Técnico', descripcion: 'Panel de tickets' },
  { id: 'laboratorios', label: 'Laboratorios', descripcion: 'Matriz de computadoras' },
]

interface HeaderProps {
  vista: Vista
  setVista: (v: Vista) => void
}

export function Header({ vista, setVista }: HeaderProps) {
  const { tema, toggleTema } = useSmartcus()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-700 dark:bg-slate-900/85">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-electric-600 font-bold text-white shadow-sm">
            SC
          </div>
          <div>
            <p className="text-base font-bold leading-tight text-slate-900 dark:text-white">
              Smartcus FISI
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monitoreo energético · UNMSM
            </p>
          </div>
          <span className="ml-2 hidden rounded-full bg-alert-300/30 px-2.5 py-0.5 text-xs font-semibold text-alert-600 sm:inline dark:text-alert-300">
            Modo Demo
          </span>
        </div>

        <div className="flex items-center gap-2">
          <nav className="flex flex-1 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {VISTAS.map((v) => {
              const activo = v.id === vista
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVista(v.id)}
                  title={v.descripcion}
                  className={
                    'flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition ' +
                    (activo
                      ? 'bg-white text-electric-700 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white')
                  }
                >
                  {v.label}
                </button>
              )
            })}
          </nav>
          <button
            type="button"
            onClick={toggleTema}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Cambiar tema"
          >
            {tema === 'dark' ? 'Claro' : 'Oscuro'}
          </button>
        </div>
      </div>
    </header>
  )
}
