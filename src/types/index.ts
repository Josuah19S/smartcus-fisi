// ============================================================
// SMARTCUS FISI — Definiciones de tipos del dominio
// Modela la jerarquía de infraestructura física, la telemetría
// IoT, los actuadores de seguridad y el flujo de incidencias.
// ============================================================

export type PabellonId = 'antiguo' | 'nuevo'

export type TipoAmbiente = 'aula' | 'oficina' | 'laboratorio'

export type CategoriaDispositivo =
  | 'Proyector'
  | 'Computadora'
  | 'Pizarra Inteligente'
  | 'Impresora'

export type TipoFalla = 'Falla de Dispositivo' | 'Sin Fluido Eléctrico (Apagón)'

// Estado lógico de la alimentación de una computadora de laboratorio.
export type FuenteEnergia = 'Alimentación por Red' | 'Alimentación por Batería de Respaldo'

// Estado del actuador de seguridad / microrred (baterías).
export type EstadoActuador =
  | 'Inactivo'
  | 'Activo - Suministrando Energía de Emergencia'
  | 'Modo Apagado Seguro'

export type EstadoTicket = 'Abierto' | 'En Atención' | 'Cerrado'

export type PrioridadTicket = 'Baja' | 'Media' | 'Alta' | 'Crítica'

// ------------------------------------------------------------
// Infraestructura física
// ------------------------------------------------------------

export interface Ambiente {
  id: string
  nombre: string
  tipo: TipoAmbiente
  pisoId: string
}

// Nodo sensor lógico asociado al Tablero Eléctrico General del piso.
export interface SensorTablero {
  sensor_id: string
  ubicacion: string
  fluido_electrico: boolean
  voltaje: number
}

export interface Piso {
  id: string
  pabellonId: PabellonId
  nombre: string // "1ER PISO"
  numero: number
  ambientes: Ambiente[]
  sensor: SensorTablero
  // Actuador de seguridad (microrred / baterías) del piso.
  actuador: EstadoActuador
}

export interface Pabellon {
  id: PabellonId
  nombre: string
  pisos: Piso[]
}

// Computadora individual de un laboratorio. La sala se organiza en dos
// columnas, cada una con cinco filas, y cada fila aloja dos puestos
// (2 columnas x 5 filas x 2 puestos = 20 computadoras por laboratorio).
export interface ComputadoraLab {
  id: string
  labId: string
  labNombre: string
  ubicacion: string
  columna: number // 1..2 (bloque físico de la sala)
  fila: number // 1..5
  puesto: number // 1..2 (computadora dentro de la fila)
  etiqueta: string // identificador legible, p. ej. "C1-F3-P2"
  fuente: FuenteEnergia
  encendida: boolean
  minutosRespaldo: number // cuenta regresiva de batería
  guardadoSeguro: boolean
}

// ------------------------------------------------------------
// Incidencias / Tickets
// ------------------------------------------------------------

export interface Ticket {
  id: string
  pabellonId: PabellonId
  pabellonNombre: string
  pisoNombre: string
  ambienteNombre: string
  dispositivo: CategoriaDispositivo
  tipoFalla: TipoFalla
  estado: EstadoTicket
  prioridad: PrioridadTicket
  automatico: boolean // generado por sensor sin intervención humana
  reportadoPor: string
  createdAt: number
  closedAt: number | null
  satisfaccion: number | null // ISO 57: escala 1..10
}

// ------------------------------------------------------------
// Toast / notificaciones flotantes
// ------------------------------------------------------------

export type ToastTipo = 'info' | 'success' | 'warning' | 'critical'

export interface Toast {
  id: string
  tipo: ToastTipo
  titulo: string
  mensaje: string
}

// ------------------------------------------------------------
// Estado global de la aplicación
// ------------------------------------------------------------

export type Vista = 'dashboard' | 'reportar' | 'tickets' | 'laboratorios'

export interface AppState {
  pabellones: Pabellon[]
  computadoras: ComputadoraLab[]
  tickets: Ticket[]
  toasts: Toast[]
  // Marca de tiempo de inicio del portal (para el uptime).
  inicioPortal: number
  // Participación: total histórico de reportes ciudadanos.
  reportesComunitarios: number
}
