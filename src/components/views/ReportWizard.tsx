import { useState } from 'react'
import { useSmartcus } from '../../store/useSmartcus'
import { Card } from '../ui/Card'
import type {
  Ambiente,
  CategoriaDispositivo,
  Pabellon,
  Piso,
  TipoFalla,
} from '../../types'

const DISPOSITIVOS: CategoriaDispositivo[] = [
  'Proyector',
  'Computadora',
  'Pizarra Inteligente',
  'Impresora',
]

const FALLAS: TipoFalla[] = [
  'Falla de Dispositivo',
  'Sin Fluido Eléctrico (Apagón)',
]

const PASOS = ['Pabellón', 'Piso', 'Ambiente', 'Dispositivo'] as const

// Botón de opción reutilizable para cada paso del asistente.
function Opcion({
  activo,
  onClick,
  titulo,
  sub,
}: {
  activo: boolean
  onClick: () => void
  titulo: string
  sub?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'rounded-lg border px-4 py-3 text-left transition ' +
        (activo
          ? 'border-electric-500 bg-electric-50 ring-1 ring-electric-500 dark:bg-electric-500/15'
          : 'border-slate-200 bg-white hover:border-electric-300 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-electric-500/60')
      }
    >
      <span className="block text-sm font-semibold text-slate-900 dark:text-white">
        {titulo}
      </span>
      {sub && (
        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
          {sub}
        </span>
      )}
    </button>
  )
}

export function ReportWizard() {
  const { state, dispatch } = useSmartcus()
  const [paso, setPaso] = useState(0)
  const [pabellon, setPabellon] = useState<Pabellon | null>(null)
  const [piso, setPiso] = useState<Piso | null>(null)
  const [ambiente, setAmbiente] = useState<Ambiente | null>(null)
  const [dispositivo, setDispositivo] = useState<CategoriaDispositivo | null>(null)
  const [falla, setFalla] = useState<TipoFalla>('Falla de Dispositivo')

  const reiniciar = () => {
    setPaso(0)
    setPabellon(null)
    setPiso(null)
    setAmbiente(null)
    setDispositivo(null)
    setFalla('Falla de Dispositivo')
  }

  const enviar = () => {
    if (!pabellon || !piso || !ambiente || !dispositivo) return
    dispatch({
      type: 'SUBMIT_REPORT',
      reporte: {
        pabellonId: pabellon.id,
        pabellonNombre: pabellon.nombre,
        pisoNombre: piso.nombre,
        ambienteNombre: ambiente.nombre,
        dispositivo,
        tipoFalla: falla,
      },
    })
    reiniciar()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Indicador de progreso */}
      <div className="flex items-center gap-2">
        {PASOS.map((p, i) => (
          <div key={p} className="flex flex-1 items-center gap-2">
            <div
              className={
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ' +
                (i <= paso
                  ? 'bg-electric-600 text-white'
                  : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400')
              }
            >
              {i + 1}
            </div>
            <span
              className={
                'hidden text-xs font-medium sm:block ' +
                (i <= paso
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-400')
              }
            >
              {p}
            </span>
            {i < PASOS.length - 1 && (
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            )}
          </div>
        ))}
      </div>

      <Card className="p-5">
        {paso === 0 && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Seleccione el pabellón
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {state.pabellones.map((p) => (
                <Opcion
                  key={p.id}
                  activo={pabellon?.id === p.id}
                  onClick={() => {
                    setPabellon(p)
                    setPiso(null)
                    setAmbiente(null)
                    setPaso(1)
                  }}
                  titulo={p.nombre}
                  sub={`${p.pisos.length} pisos`}
                />
              ))}
            </div>
          </div>
        )}

        {paso === 1 && pabellon && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Seleccione el piso · {pabellon.nombre}
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {pabellon.pisos.map((p) => (
                <Opcion
                  key={p.id}
                  activo={piso?.id === p.id}
                  onClick={() => {
                    setPiso(p)
                    setAmbiente(null)
                    setPaso(2)
                  }}
                  titulo={p.nombre}
                  sub={`${p.ambientes.length} ambientes`}
                />
              ))}
            </div>
          </div>
        )}

        {paso === 2 && piso && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Seleccione el aula u oficina
            </p>
            <div className="grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2">
              {piso.ambientes.map((a) => (
                <Opcion
                  key={a.id}
                  activo={ambiente?.id === a.id}
                  onClick={() => {
                    setAmbiente(a)
                    setPaso(3)
                  }}
                  titulo={a.nombre}
                  sub={a.tipo}
                />
              ))}
            </div>
          </div>
        )}

        {paso === 3 && ambiente && (
          <div className="space-y-4">
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Seleccione el dispositivo
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {DISPOSITIVOS.map((d) => (
                  <Opcion
                    key={d}
                    activo={dispositivo === d}
                    onClick={() => setDispositivo(d)}
                    titulo={d}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Tipo de falla
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {FALLAS.map((f) => (
                  <Opcion
                    key={f}
                    activo={falla === f}
                    onClick={() => setFalla(f)}
                    titulo={f}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navegación */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setPaso((s) => Math.max(0, s - 1))}
            disabled={paso === 0}
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Atrás
          </button>
          {paso < 3 ? (
            <p className="text-xs text-slate-400">
              Seleccione una opción para continuar
            </p>
          ) : (
            <button
              type="button"
              onClick={enviar}
              disabled={!dispositivo}
              className="rounded-lg bg-electric-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-electric-700 disabled:opacity-40"
            >
              Enviar reporte a Soporte
            </button>
          )}
        </div>
      </Card>

      {/* Resumen de la selección */}
      {pabellon && (
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Resumen del reporte
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
            {[
              pabellon?.nombre,
              piso?.nombre,
              ambiente?.nombre,
              dispositivo,
              dispositivo ? falla : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </Card>
      )}
    </div>
  )
}
