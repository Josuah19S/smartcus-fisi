// ============================================================
// SMARTCUS FISI — Tickets de demostración pre-cargados
// Provee un historial operativo realista para alimentar las
// métricas ISO desde el primer render (Modo Demo).
// ============================================================

import type { Ticket } from '../types'

const MIN = 60_000
const HORA = 60 * MIN

let n = 0
const ticketId = () => `TK-${(1000 + n++).toString()}`

export function seedTickets(): Ticket[] {
  const ahora = Date.now()

  return [
    {
      id: ticketId(),
      pabellonId: 'antiguo',
      pabellonNombre: 'Antiguo Pabellón',
      pisoNombre: '1ER PISO',
      ambienteNombre: 'Aula 104',
      dispositivo: 'Proyector',
      tipoFalla: 'Falla de Dispositivo',
      estado: 'En Atención',
      prioridad: 'Media',
      automatico: false,
      reportadoPor: 'Docente · FISI',
      createdAt: ahora - 42 * MIN,
      closedAt: null,
      satisfaccion: null,
    },
    {
      id: ticketId(),
      pabellonId: 'nuevo',
      pabellonNombre: 'Nuevo Pabellón',
      pisoNombre: '2DO PISO',
      ambienteNombre: 'LAB-02',
      dispositivo: 'Computadora',
      tipoFalla: 'Falla de Dispositivo',
      estado: 'Abierto',
      prioridad: 'Alta',
      automatico: false,
      reportadoPor: 'Estudiante · FISI',
      createdAt: ahora - 12 * MIN,
      closedAt: null,
      satisfaccion: null,
    },
    {
      id: ticketId(),
      pabellonId: 'antiguo',
      pabellonNombre: 'Antiguo Pabellón',
      pisoNombre: '3ER PISO',
      ambienteNombre: 'Unidad de Matrícula',
      dispositivo: 'Impresora',
      tipoFalla: 'Falla de Dispositivo',
      estado: 'Cerrado',
      prioridad: 'Baja',
      automatico: false,
      reportadoPor: 'Personal Administrativo',
      createdAt: ahora - 5 * HORA,
      closedAt: ahora - 5 * HORA + 95 * MIN,
      satisfaccion: 9,
    },
    {
      id: ticketId(),
      pabellonId: 'nuevo',
      pabellonNombre: 'Nuevo Pabellón',
      pisoNombre: '1ER PISO',
      ambienteNombre: 'Aula 103',
      dispositivo: 'Pizarra Inteligente',
      tipoFalla: 'Falla de Dispositivo',
      estado: 'Cerrado',
      prioridad: 'Media',
      automatico: false,
      reportadoPor: 'Docente · FISI',
      createdAt: ahora - 26 * HORA,
      closedAt: ahora - 26 * HORA + 48 * MIN,
      satisfaccion: 8,
    },
    {
      id: ticketId(),
      pabellonId: 'antiguo',
      pabellonNombre: 'Antiguo Pabellón',
      pisoNombre: '2DO PISO',
      ambienteNombre: 'Aula 203',
      dispositivo: 'Proyector',
      tipoFalla: 'Sin Fluido Eléctrico (Apagón)',
      estado: 'Cerrado',
      prioridad: 'Alta',
      automatico: false,
      reportadoPor: 'Estudiante · FISI',
      createdAt: ahora - 50 * HORA,
      closedAt: ahora - 50 * HORA + 36 * MIN,
      satisfaccion: 10,
    },
    {
      id: ticketId(),
      pabellonId: 'nuevo',
      pabellonNombre: 'Nuevo Pabellón',
      pisoNombre: '3ER PISO',
      ambienteNombre: 'LAB-05',
      dispositivo: 'Computadora',
      tipoFalla: 'Falla de Dispositivo',
      estado: 'Cerrado',
      prioridad: 'Media',
      automatico: false,
      reportadoPor: 'Estudiante · FISI',
      createdAt: ahora - 72 * HORA,
      closedAt: ahora - 72 * HORA + 110 * MIN,
      satisfaccion: 7,
    },
  ]
}
