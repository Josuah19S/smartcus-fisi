import { useState } from 'react'
import { useSmartcus } from '../../store/useSmartcus'

// Panel flotante de control de eventos (Trigger Panel) exclusivo para la
// demostración ante el jurado de la Hackatón.
export function SimulationPanel() {
  const { state, dispatch } = useSmartcus()
  const [abierto, setAbierto] = useState(true)

  const antiguoP3 = state.pabellones
    .find((p) => p.id === 'antiguo')
    ?.pisos.find((p) => p.numero === 3)
  const apagonActivo = antiguoP3 ? !antiguoP3.sensor.fluido_electrico : false

  const hayAlgunCorte = state.pabellones.some((pab) =>
    pab.pisos.some((p) => !p.sensor.fluido_electrico),
  )

  return (
    <div className="fixed bottom-4 left-4 z-50 w-[320px] max-w-[calc(100vw-2rem)]">
      <div className="overflow-hidden rounded-xl border border-electric-500/40 bg-slate-900 text-white shadow-2xl">
        <button
          type="button"
          onClick={() => setAbierto((a) => !a)}
          className="flex w-full items-center justify-between gap-2 bg-slate-800 px-4 py-2.5"
        >
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span className="h-2 w-2 animate-pulse rounded-full bg-alert-400" />
            Panel de Simulación · Jurado
          </span>
          <span className="text-xs text-slate-400">{abierto ? 'Ocultar' : 'Mostrar'}</span>
        </button>

        {abierto && (
          <div className="space-y-3 p-4">
            <p className="text-xs leading-relaxed text-slate-400">
              Disparadores de infraestructura para la demo. Las acciones impactan en
              milisegundos a las vistas pública y de soporte.
            </p>

            <button
              type="button"
              onClick={() => dispatch({ type: 'SIMULAR_APAGON_ANTIGUO_P3' })}
              disabled={apagonActivo}
              className={
                'w-full rounded-lg px-4 py-3 text-left text-sm font-semibold transition ' +
                (apagonActivo
                  ? 'cursor-not-allowed bg-slate-700 text-slate-400'
                  : 'bg-alert-400 text-slate-900 hover:bg-alert-300')
              }
            >
              {apagonActivo
                ? 'Apagón activo en Antiguo · Piso 3'
                : 'Simular Apagón — Antiguo Pabellón · Piso 3'}
              <span className="mt-1 block text-[11px] font-normal opacity-80">
                Corta el tablero, conmuta 60 PC a batería y autogenera un ticket crítico.
              </span>
            </button>

            <div className="grid grid-cols-1 gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Control manual de tableros
              </p>
              {state.pabellones.map((pab) => (
                <div key={pab.id} className="space-y-1.5">
                  <p className="text-xs font-medium text-slate-300">{pab.nombre}</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {pab.pisos.map((piso) => {
                      const sin = !piso.sensor.fluido_electrico
                      return (
                        <button
                          key={piso.id}
                          type="button"
                          onClick={() =>
                            dispatch({
                              type: 'SET_FLUIDO',
                              pisoId: piso.id,
                              fluido: sin,
                            })
                          }
                          className={
                            'rounded-md px-2 py-1.5 text-xs font-medium transition ' +
                            (sin
                              ? 'bg-alert-400/20 text-alert-300 ring-1 ring-alert-400/40'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700')
                          }
                        >
                          P{piso.numero}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: 'RESTAURAR_TODO' })}
              disabled={!hayAlgunCorte}
              className="w-full rounded-lg bg-electric-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-electric-700 disabled:opacity-40"
            >
              Restaurar fluido eléctrico
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
