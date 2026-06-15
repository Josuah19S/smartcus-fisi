// ============================================================
// SMARTCUS FISI — Reducer y lógica de negocio (Backend simulado)
// Concentra el manejo de estado client-side: reportes, cierre de
// tickets, telemetría del sensor del tablero y el broadcast a los
// actuadores de seguridad (baterías / microrred).
// ============================================================

import type {
  AppState,
  CategoriaDispositivo,
  ComputadoraLab,
  PabellonId,
  Piso,
  PrioridadTicket,
  Ticket,
  TipoFalla,
  Toast,
  ToastTipo,
} from '../types'

const MINUTOS_RESPALDO = 15

export interface NuevoReporte {
  pabellonId: PabellonId
  pabellonNombre: string
  pisoNombre: string
  ambienteNombre: string
  dispositivo: CategoriaDispositivo
  tipoFalla: TipoFalla
}

export type Accion =
  | { type: 'SUBMIT_REPORT'; reporte: NuevoReporte }
  | { type: 'TOMAR_TICKET'; ticketId: string }
  | { type: 'CLOSE_TICKET'; ticketId: string; satisfaccion: number }
  | { type: 'SET_FLUIDO'; pisoId: string; fluido: boolean }
  | { type: 'TOGGLE_PC_FUENTE'; pcId: string }
  | { type: 'SIMULAR_APAGON_ANTIGUO_P3' }
  | { type: 'RESTAURAR_TODO' }
  | { type: 'TICK_BATERIA' }
  | { type: 'ADD_TOAST'; toast: Omit<Toast, 'id'> }
  | { type: 'DISMISS_TOAST'; id: string }

let toastSeq = 0
let ticketSeq = 5000

const nuevoToast = (toast: Omit<Toast, 'id'>): Toast => ({
  ...toast,
  id: `toast-${toastSeq++}`,
})

const prioridadPorFalla = (falla: TipoFalla): PrioridadTicket =>
  falla === 'Sin Fluido Eléctrico (Apagón)' ? 'Alta' : 'Media'

// Devuelve los IDs de los laboratorios contenidos en un piso.
const labsDePiso = (piso: Piso): string[] =>
  piso.ambientes.filter((a) => a.tipo === 'laboratorio').map((a) => a.id)

// ------------------------------------------------------------
// Broadcast a actuadores: aplica un corte / restauración de
// fluido eléctrico a un piso y propaga el efecto a las baterías
// de las computadoras de sus laboratorios (Sección 7 de la spec).
// ------------------------------------------------------------
function aplicarFluido(state: AppState, pisoId: string, fluido: boolean): AppState {
  let pisoAfectado: Piso | undefined
  let pabId: PabellonId | undefined

  const pabellones = state.pabellones.map((pab) => ({
    ...pab,
    pisos: pab.pisos.map((piso) => {
      if (piso.id !== pisoId) return piso
      pisoAfectado = piso
      pabId = pab.id
      return {
        ...piso,
        sensor: {
          ...piso.sensor,
          fluido_electrico: fluido,
          voltaje: fluido ? 220 : 0,
        },
        actuador: fluido
          ? ('Inactivo' as const)
          : ('Activo - Suministrando Energía de Emergencia' as const),
      }
    }),
  }))

  if (!pisoAfectado || !pabId) return state

  const labIds = new Set(labsDePiso(pisoAfectado))

  // Regla de negocio de la batería: las computadoras de laboratorio
  // conmutan a respaldo y arrancan el guardado seguro.
  const computadoras: ComputadoraLab[] = state.computadoras.map((pc) => {
    if (!labIds.has(pc.labId)) return pc
    return fluido
      ? {
          ...pc,
          fuente: 'Alimentación por Red',
          encendida: true,
          minutosRespaldo: MINUTOS_RESPALDO,
          guardadoSeguro: false,
        }
      : {
          ...pc,
          fuente: 'Alimentación por Batería de Respaldo',
          encendida: true,
          minutosRespaldo: MINUTOS_RESPALDO,
          guardadoSeguro: true,
        }
  })

  let tickets = state.tickets
  const toasts = [...state.toasts]

  if (!fluido) {
    // Auto-genera un ticket crítico por sensor (sin intervención humana).
    const yaExiste = tickets.some(
      (t) =>
        t.automatico &&
        t.estado !== 'Cerrado' &&
        t.pisoNombre === pisoAfectado!.nombre &&
        t.pabellonId === pabId,
    )
    if (!yaExiste) {
      const ticket: Ticket = {
        id: `TK-${ticketSeq++}`,
        pabellonId: pabId,
        pabellonNombre: pisoAfectado.sensor.ubicacion.split(' - ')[0],
        pisoNombre: pisoAfectado.nombre,
        ambienteNombre: 'Tablero Eléctrico General',
        dispositivo: 'Computadora',
        tipoFalla: 'Sin Fluido Eléctrico (Apagón)',
        estado: 'Abierto',
        prioridad: 'Crítica',
        automatico: true,
        reportadoPor: `Sensor IoT · ${pisoAfectado.sensor.sensor_id}`,
        createdAt: Date.now(),
        closedAt: null,
        satisfaccion: null,
      }
      tickets = [ticket, ...tickets]
    }
  }

  return { ...state, pabellones, computadoras, tickets, toasts }
}

export function reducer(state: AppState, accion: Accion): AppState {
  switch (accion.type) {
    case 'SUBMIT_REPORT': {
      const r = accion.reporte
      const ticket: Ticket = {
        id: `TK-${ticketSeq++}`,
        pabellonId: r.pabellonId,
        pabellonNombre: r.pabellonNombre,
        pisoNombre: r.pisoNombre,
        ambienteNombre: r.ambienteNombre,
        dispositivo: r.dispositivo,
        tipoFalla: r.tipoFalla,
        estado: 'Abierto',
        prioridad: prioridadPorFalla(r.tipoFalla),
        automatico: false,
        reportadoPor: 'Comunidad FISI',
        createdAt: Date.now(),
        closedAt: null,
        satisfaccion: null,
      }
      return {
        ...state,
        tickets: [ticket, ...state.tickets],
        reportesComunitarios: state.reportesComunitarios + 1,
        toasts: [
          ...state.toasts,
          nuevoToast({
            tipo: 'success',
            titulo: 'Reporte registrado',
            mensaje:
              'Alerta enviada directamente a Soporte Técnico y a la Unidad de Informática.',
          }),
        ],
      }
    }

    case 'TOMAR_TICKET':
      return {
        ...state,
        tickets: state.tickets.map((t) =>
          t.id === accion.ticketId && t.estado === 'Abierto'
            ? { ...t, estado: 'En Atención' }
            : t,
        ),
      }

    case 'CLOSE_TICKET':
      return {
        ...state,
        tickets: state.tickets.map((t) =>
          t.id === accion.ticketId
            ? {
                ...t,
                estado: 'Cerrado',
                closedAt: Date.now(),
                satisfaccion: accion.satisfaccion,
              }
            : t,
        ),
        toasts: [
          ...state.toasts,
          nuevoToast({
            tipo: 'info',
            titulo: 'Incidencia cerrada',
            mensaje: `Satisfacción registrada (ISO 57): ${accion.satisfaccion}/10.`,
          }),
        ],
      }

    case 'SET_FLUIDO':
      return aplicarFluido(state, accion.pisoId, accion.fluido)

    case 'TOGGLE_PC_FUENTE': {
      // Interruptor de energía secundario por computadora (Sección 4):
      // conmuta entre Alimentación por Red y Batería de Respaldo.
      const computadoras = state.computadoras.map((pc) => {
        if (pc.id !== accion.pcId) return pc
        const aBateria = pc.fuente === 'Alimentación por Red'
        return aBateria
          ? {
              ...pc,
              fuente: 'Alimentación por Batería de Respaldo' as const,
              encendida: true,
              minutosRespaldo: MINUTOS_RESPALDO,
              guardadoSeguro: true,
            }
          : {
              ...pc,
              fuente: 'Alimentación por Red' as const,
              encendida: true,
              minutosRespaldo: MINUTOS_RESPALDO,
              guardadoSeguro: false,
            }
      })
      return { ...state, computadoras }
    }

    case 'SIMULAR_APAGON_ANTIGUO_P3': {
      const antiguo = state.pabellones.find((p) => p.id === 'antiguo')
      const piso3 = antiguo?.pisos.find((p) => p.numero === 3)
      if (!piso3) return state
      const conApagon = aplicarFluido(state, piso3.id, false)
      return {
        ...conApagon,
        toasts: [
          ...conApagon.toasts,
          nuevoToast({
            tipo: 'critical',
            titulo: 'Corte de fluido detectado',
            mensaje:
              'Antiguo Pabellón · Piso 3 — Activación automática de sistemas de soporte. 60 computadoras en batería de respaldo.',
          }),
        ],
      }
    }

    case 'RESTAURAR_TODO': {
      let next = state
      for (const pab of state.pabellones) {
        for (const piso of pab.pisos) {
          if (!piso.sensor.fluido_electrico) {
            next = aplicarFluido(next, piso.id, true)
          }
        }
      }
      // Cierra de forma controlada los tickets automáticos de apagón.
      const tickets = next.tickets.map((t) =>
        t.automatico && t.estado !== 'Cerrado'
          ? { ...t, estado: 'En Atención' as const }
          : t,
      )
      return {
        ...next,
        tickets,
        toasts: [
          ...next.toasts,
          nuevoToast({
            tipo: 'success',
            titulo: 'Fluido eléctrico restaurado',
            mensaje: 'Todos los pisos retornaron a Alimentación por Red.',
          }),
        ],
      }
    }

    case 'TICK_BATERIA': {
      let huboCambio = false
      const computadoras = state.computadoras.map((pc) => {
        if (pc.fuente !== 'Alimentación por Batería de Respaldo' || !pc.encendida) {
          return pc
        }
        huboCambio = true
        const restante = Math.max(0, pc.minutosRespaldo - 1 / 60)
        return {
          ...pc,
          minutosRespaldo: restante,
          encendida: restante > 0,
          guardadoSeguro: true,
        }
      })
      return huboCambio ? { ...state, computadoras } : state
    }

    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, nuevoToast(accion.toast)] }

    case 'DISMISS_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== accion.id),
      }

    default:
      return state
  }
}

export const toastIcono: Record<ToastTipo, string> = {
  info: 'Info',
  success: 'OK',
  warning: 'Aviso',
  critical: 'Crítico',
}
