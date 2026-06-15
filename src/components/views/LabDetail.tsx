import { useMemo, useState } from 'react'
import { useSmartcus } from '../../store/useSmartcus'
import { useAhora } from '../../hooks/useAhora'
import { formatMinutos } from '../../utils/format'
import { Card, CardHeader } from '../ui/Card'
import { Badge } from '../ui/Badge'
import type { Ambiente, ComputadoraLab, Piso } from '../../types'

interface LabRef {
  lab: Ambiente
  piso: Piso
  pabellonId: string
  pabellonNombre: string
  etiqueta: string
}

// Tarjeta de una computadora con su interruptor de energía secundario.
function PcCard({ pc }: { pc: ComputadoraLab }) {
  const { dispatch } = useSmartcus()
  const enBateria = pc.fuente === 'Alimentación por Batería de Respaldo'
  const apagada = !pc.encendida

  return (
    <div
      className={
        'rounded-lg border p-2.5 text-center transition ' +
        (apagada
          ? 'border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800/40'
          : enBateria
            ? 'border-alert-400/60 bg-alert-300/10'
            : 'border-emerald-400/50 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5')
      }
    >
      <div className="flex items-center justify-center gap-1.5">
        <span
          className={
            'h-2 w-2 rounded-full ' +
            (apagada
              ? 'bg-slate-400'
              : enBateria
                ? 'animate-pulse bg-alert-400'
                : 'bg-emerald-500')
          }
        />
        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
          {pc.etiqueta}
        </span>
      </div>

      <p className="mt-1 text-[10px] leading-tight text-slate-500 dark:text-slate-400">
        {apagada ? 'Apagado seguro' : enBateria ? 'Batería' : 'Red'}
      </p>

      {enBateria && !apagada && (
        <p className="font-mono text-[11px] font-bold tabular-nums text-alert-600 dark:text-alert-300">
          {formatMinutos(pc.minutosRespaldo)}
        </p>
      )}

      <button
        type="button"
        onClick={() => dispatch({ type: 'TOGGLE_PC_FUENTE', pcId: pc.id })}
        className={
          'mt-1.5 w-full rounded-md px-1.5 py-1 text-[10px] font-semibold transition ' +
          (enBateria
            ? 'bg-electric-600 text-white hover:bg-electric-700'
            : 'border border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700')
        }
      >
        {enBateria ? 'Pasar a Red' : 'Pasar a Batería'}
      </button>
    </div>
  )
}

export function LabDetail() {
  const { state, dispatch } = useSmartcus()
  useAhora(1000) // refresca cuentas regresivas de batería
  const [labId, setLabId] = useState<string | null>(null)

  // Lista de todos los laboratorios con su contexto de pabellón y piso.
  const labs = useMemo<LabRef[]>(() => {
    const lista: LabRef[] = []
    for (const pab of state.pabellones) {
      for (const piso of pab.pisos) {
        for (const amb of piso.ambientes) {
          if (amb.tipo === 'laboratorio') {
            lista.push({
              lab: amb,
              piso,
              pabellonId: pab.id,
              pabellonNombre: pab.nombre,
              etiqueta: `${pab.nombre} · P${piso.numero} · ${amb.nombre}`,
            })
          }
        }
      }
    }
    return lista
  }, [state.pabellones])

  const seleccionado =
    labs.find((l) => l.lab.id === labId) ?? labs[0]

  const computadoras = state.computadoras.filter(
    (pc) => pc.labId === seleccionado.lab.id,
  )
  const enRed = computadoras.filter(
    (c) => c.fuente === 'Alimentación por Red' && c.encendida,
  ).length
  const enBateria = computadoras.filter(
    (c) => c.fuente === 'Alimentación por Batería de Respaldo' && c.encendida,
  ).length
  const apagadas = computadoras.filter((c) => !c.encendida).length
  const sinFluido = !seleccionado.piso.sensor.fluido_electrico

  // Agrupa las computadoras por columna -> fila para reconstruir la sala.
  const columnas = [1, 2].map((col) => ({
    columna: col,
    filas: [1, 2, 3, 4, 5].map((fila) => ({
      fila,
      puestos: computadoras
        .filter((c) => c.columna === col && c.fila === fila)
        .sort((a, b) => a.puesto - b.puesto),
    })),
  }))

  return (
    <div className="space-y-4">
      {/* Selector de laboratorio */}
      <Card className="p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Seleccione un laboratorio ({labs.length} disponibles)
        </p>
        <div className="flex flex-wrap gap-2">
          {labs.map((l) => {
            const activo = l.lab.id === seleccionado.lab.id
            const corte = !l.piso.sensor.fluido_electrico
            return (
              <button
                key={l.lab.id}
                type="button"
                onClick={() => setLabId(l.lab.id)}
                className={
                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition ' +
                  (activo
                    ? 'border-electric-500 bg-electric-600 text-white'
                    : corte
                      ? 'border-alert-400/60 bg-alert-300/10 text-alert-600 dark:text-alert-300'
                      : 'border-slate-200 text-slate-600 hover:border-electric-300 dark:border-slate-700 dark:text-slate-300')
                }
              >
                {l.etiqueta}
              </button>
            )
          })}
        </div>
      </Card>

      <Card>
        <CardHeader
          titulo={`${seleccionado.lab.nombre} — ${seleccionado.pabellonNombre}`}
          subtitulo={`${seleccionado.piso.nombre} · Tablero ${seleccionado.piso.sensor.sensor_id} · ${computadoras.length} computadoras`}
          accion={
            <Badge tono={sinFluido ? 'alert' : 'success'}>
              {sinFluido ? 'Piso sin energía' : 'Piso operativo'}
            </Badge>
          }
        />

        {/* Resumen de estados */}
        <div className="grid grid-cols-3 gap-3 px-5 py-4">
          <div className="rounded-lg border border-emerald-400/40 bg-emerald-50/50 p-3 text-center dark:border-emerald-500/30 dark:bg-emerald-500/5">
            <p className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-300">
              {enRed}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">En Red</p>
          </div>
          <div className="rounded-lg border border-alert-400/40 bg-alert-300/10 p-3 text-center">
            <p className="text-2xl font-bold tabular-nums text-alert-600 dark:text-alert-300">
              {enBateria}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              En Batería
            </p>
          </div>
          <div className="rounded-lg border border-slate-300 bg-slate-100 p-3 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <p className="text-2xl font-bold tabular-nums text-slate-500 dark:text-slate-400">
              {apagadas}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Apagado seguro
            </p>
          </div>
        </div>

        {/* Matriz física de la sala: 2 columnas x 5 filas x 2 puestos */}
        <div className="grid gap-4 px-5 pb-5 sm:grid-cols-2">
          {columnas.map(({ columna, filas }) => (
            <div
              key={columna}
              className="rounded-xl border border-dashed border-slate-300 p-3 dark:border-slate-700"
            >
              <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Columna {columna}
              </p>
              <div className="space-y-2">
                {filas.map(({ fila, puestos }) => (
                  <div key={fila} className="grid grid-cols-2 gap-2">
                    {puestos.map((pc) => (
                      <PcCard key={pc.id} pc={pc} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-700">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Interruptor de energía secundario por computadora · ISO 37122 Ind. 5
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                computadoras
                  .filter((c) => c.fuente === 'Alimentación por Red')
                  .forEach((c) =>
                    dispatch({ type: 'TOGGLE_PC_FUENTE', pcId: c.id }),
                  )
              }
              className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Todo a Batería
            </button>
            <button
              type="button"
              onClick={() =>
                computadoras
                  .filter(
                    (c) => c.fuente === 'Alimentación por Batería de Respaldo',
                  )
                  .forEach((c) =>
                    dispatch({ type: 'TOGGLE_PC_FUENTE', pcId: c.id }),
                  )
              }
              className="rounded-md bg-electric-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-electric-700"
            >
              Todo a Red
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}
