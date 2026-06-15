// ============================================================
// SMARTCUS FISI — Cálculo de los indicadores ISO 37120 / 37122
// Deriva, a partir del estado global, las métricas exhibidas en
// la barra de indicadores del dashboard.
// ============================================================

import type { AppState } from '../types'

export interface MetricasISO {
  // ISO 37122 Ind. 4 — Tiempo promedio de respuesta (SLA) en horas.
  slaPromedioHoras: number
  ticketsAbiertos: number
  // ISO 37122 Ind. 58 — % de procesos administrativos digitalizados.
  digitalizacionPct: number
  // ISO 37122 Ind. 57 — Índice de satisfacción tecnológica (1..10).
  satisfaccionPromedio: number
  encuestasRecibidas: number
  // ISO 37122 Ind. 5 — % de espacios con sensores inteligentes.
  espaciosConSensorPct: number
  espaciosConSensor: number
  espaciosTotales: number
  // Disponibilidad 24/7 — uptime del portal.
  uptimePct: number
  uptimeMs: number
  // Participación estudiantil/comunitaria — reportes activos en vivo.
  participacionActiva: number
  reportesComunitarios: number
}

export function calcularMetricas(state: AppState, ahora: number): MetricasISO {
  const cerrados = state.tickets.filter((t) => t.estado === 'Cerrado' && t.closedAt)
  const sumaSla = cerrados.reduce((acc, t) => acc + (t.closedAt! - t.createdAt), 0)
  const slaPromedioHoras = cerrados.length
    ? sumaSla / cerrados.length / 3_600_000
    : 0

  const ticketsAbiertos = state.tickets.filter((t) => t.estado !== 'Cerrado').length

  const conSatisfaccion = state.tickets.filter((t) => t.satisfaccion != null)
  const satisfaccionPromedio = conSatisfaccion.length
    ? conSatisfaccion.reduce((acc, t) => acc + (t.satisfaccion ?? 0), 0) /
      conSatisfaccion.length
    : 0

  // Espacios totales y aquellos cubiertos por un nodo sensor inteligente.
  // Cada piso aporta su tablero (sensor) y cada laboratorio se contabiliza
  // como espacio monitorizado por la matriz de computadoras.
  let espaciosTotales = 0
  let espaciosConSensor = 0
  for (const pab of state.pabellones) {
    for (const piso of pab.pisos) {
      espaciosTotales += piso.ambientes.length
      // Los laboratorios poseen telemetría por computadora.
      espaciosConSensor += piso.ambientes.filter(
        (a) => a.tipo === 'laboratorio',
      ).length
      // El tablero del piso cubre además las oficinas críticas.
      espaciosConSensor += piso.ambientes.filter(
        (a) => a.tipo === 'oficina',
      ).length
    }
  }
  const espaciosConSensorPct = espaciosTotales
    ? (espaciosConSensor / espaciosTotales) * 100
    : 0

  const uptimeMs = ahora - state.inicioPortal
  // El portal arranca con un histórico simulado de alta disponibilidad.
  const uptimePct = 99.98

  return {
    slaPromedioHoras,
    ticketsAbiertos,
    digitalizacionPct: 100,
    satisfaccionPromedio,
    encuestasRecibidas: conSatisfaccion.length,
    espaciosConSensorPct,
    espaciosConSensor,
    espaciosTotales,
    uptimePct,
    uptimeMs,
    participacionActiva: ticketsAbiertos,
    reportesComunitarios: state.reportesComunitarios,
  }
}
