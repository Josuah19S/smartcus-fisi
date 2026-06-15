import { useSmartcus } from '../../store/useSmartcus'
import { useAhora } from '../../hooks/useAhora'
import { formatMinutos } from '../../utils/format'
import { Badge } from '../ui/Badge'
import type { ComputadoraLab, Piso } from '../../types'

// Cuenta regresiva de batería para las computadoras de un laboratorio.
function RespaldoLab({ computadoras }: { computadoras: ComputadoraLab[] }) {
  if (computadoras.length === 0) return null
  const restante = Math.min(...computadoras.map((c) => c.minutosRespaldo))
  const labNombre = computadoras[0].labNombre
  const activas = computadoras.filter((c) => c.encendida).length

  return (
    <div className="rounded-lg border border-alert-400/40 bg-alert-300/10 p-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {labNombre}
        </span>
        <span className="font-mono text-sm font-bold tabular-nums text-alert-600 dark:text-alert-300">
          {formatMinutos(restante)}
        </span>
      </div>
      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
        {activas} PC en batería · guardado seguro en curso
      </p>
      <div className="mt-2 grid grid-cols-10 gap-1">
        {computadoras.map((pc) => (
          <span
            key={pc.id}
            title={`Fila ${pc.fila} · Col ${pc.columna} — ${pc.fuente}`}
            className={
              'h-2 rounded-sm ' +
              (pc.encendida ? 'bg-alert-400' : 'bg-slate-300 dark:bg-slate-600')
            }
          />
        ))}
      </div>
    </div>
  )
}

function PisoCard({ piso }: { piso: Piso }) {
  const { state } = useSmartcus()
  const sinEnergia = !piso.sensor.fluido_electrico
  const labIds = new Set(
    piso.ambientes.filter((a) => a.tipo === 'laboratorio').map((a) => a.id),
  )
  const compsPorLab = new Map<string, ComputadoraLab[]>()
  if (sinEnergia) {
    for (const pc of state.computadoras) {
      if (labIds.has(pc.labId)) {
        const arr = compsPorLab.get(pc.labId) ?? []
        arr.push(pc)
        compsPorLab.set(pc.labId, arr)
      }
    }
  }

  return (
    <div
      className={
        'rounded-xl border p-4 transition ' +
        (sinEnergia
          ? 'animate-pulse-alert border-alert-400 bg-alert-300/10'
          : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60')
      }
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {piso.nombre}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {piso.ambientes.length} ambientes · {piso.sensor.sensor_id}
          </p>
        </div>
        <Badge tono={sinEnergia ? 'alert' : 'success'}>
          {sinEnergia ? 'Sin energía' : 'Operativo'}
        </Badge>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">Voltaje</span>
        <span
          className={
            'font-mono font-semibold tabular-nums ' +
            (sinEnergia
              ? 'text-alert-600 dark:text-alert-300'
              : 'text-emerald-600 dark:text-emerald-300')
          }
        >
          {piso.sensor.voltaje} V
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">Microrred</span>
        <span className="text-right text-slate-700 dark:text-slate-200">
          {piso.actuador}
        </span>
      </div>

      {sinEnergia && compsPorLab.size > 0 && (
        <div className="mt-3 space-y-2">
          {[...compsPorLab.values()].map((comps) => (
            <RespaldoLab key={comps[0].labId} computadoras={comps} />
          ))}
        </div>
      )}
    </div>
  )
}

export function PublicDashboard() {
  const { state } = useSmartcus()
  useAhora(1000) // refresca contadores de batería

  const pisosSinEnergia = state.pabellones.flatMap((pab) =>
    pab.pisos
      .filter((p) => !p.sensor.fluido_electrico)
      .map((p) => `${pab.nombre} · ${p.nombre}`),
  )

  return (
    <div className="space-y-5">
      {pisosSinEnergia.length > 0 && (
        <div className="animate-pulse-alert flex flex-col gap-1 rounded-xl border-2 border-alert-400 bg-alert-300/15 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-alert-600 dark:text-alert-300">
              Banner de urgencia · Corte de fluido detectado
            </p>
            <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-200">
              Activación de sistemas de soporte en: {pisosSinEnergia.join(' — ')}.
              No realice traslados a estas zonas hasta su normalización.
            </p>
          </div>
          <Badge tono="danger">{pisosSinEnergia.length} zona(s) afectada(s)</Badge>
        </div>
      )}

      {state.pabellones.map((pab) => (
        <section key={pab.id}>
          <div className="mb-2 flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {pab.nombre}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {pab.pisos.length} pisos
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pab.pisos.map((piso) => (
              <PisoCard key={piso.id} piso={piso} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
