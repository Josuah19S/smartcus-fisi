import { useSmartcus } from '../../store/useSmartcus'
import { useAhora } from '../../hooks/useAhora'
import { calcularMetricas } from '../../utils/metrics'
import { formatDuracion } from '../../utils/format'

interface MetricaVisual {
  iso: string
  titulo: string
  valor: string
  detalle: string
  acento: 'electric' | 'alert' | 'success'
}

const ACENTOS = {
  electric: 'text-electric-600 dark:text-electric-300',
  alert: 'text-alert-600 dark:text-alert-300',
  success: 'text-emerald-600 dark:text-emerald-300',
} as const

export function MetricsBar() {
  const { state } = useSmartcus()
  const ahora = useAhora(1000)
  const m = calcularMetricas(state, ahora)

  const metricas: MetricaVisual[] = [
    {
      iso: 'ISO 37122 · Ind. 4',
      titulo: 'Tiempo de respuesta (SLA)',
      valor: `${m.slaPromedioHoras.toFixed(1)} h`,
      detalle: `${m.ticketsAbiertos} incidencias en curso`,
      acento: 'electric',
    },
    {
      iso: 'ISO 37122 · Ind. 58',
      titulo: 'Procesos digitalizados',
      valor: `${m.digitalizacionPct.toFixed(0)} %`,
      detalle: 'Migración de reportes físicos a digital',
      acento: 'success',
    },
    {
      iso: 'ISO 37122 · Ind. 57',
      titulo: 'Satisfacción tecnológica',
      valor: m.encuestasRecibidas
        ? `${m.satisfaccionPromedio.toFixed(1)} / 10`
        : '— / 10',
      detalle: `${m.encuestasRecibidas} encuestas registradas`,
      acento: 'electric',
    },
    {
      iso: 'ISO 37122 · Ind. 5',
      titulo: 'Espacios con sensores',
      valor: `${m.espaciosConSensorPct.toFixed(0)} %`,
      detalle: `${m.espaciosConSensor}/${m.espaciosTotales} ambientes monitorizados`,
      acento: 'success',
    },
    {
      iso: 'ISO 37122 · 24/7',
      titulo: 'Disponibilidad del portal',
      valor: `${m.uptimePct.toFixed(2)} %`,
      detalle: `Uptime ${formatDuracion(m.uptimeMs)}`,
      acento: 'electric',
    },
    {
      iso: 'ISO 37122 · Participación',
      titulo: 'Reportes de la comunidad',
      valor: `${m.reportesComunitarios}`,
      detalle: `${m.participacionActiva} activos · alumnos y docentes`,
      acento: 'alert',
    },
  ]

  return (
    <section
      aria-label="Indicadores ISO 37120 / 37122"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
    >
      {metricas.map((mv) => (
        <div
          key={mv.iso}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/60"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {mv.iso}
          </p>
          <p className={'mt-1.5 text-2xl font-bold tabular-nums ' + ACENTOS[mv.acento]}>
            {mv.valor}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-200">
            {mv.titulo}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {mv.detalle}
          </p>
        </div>
      ))}
    </section>
  )
}
