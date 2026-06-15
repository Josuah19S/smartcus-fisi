// ============================================================
// SMARTCUS FISI — Construcción del estado inicial (Modo Demo)
// Genera la jerarquía Pabellón -> Piso -> Ambiente, los nodos
// sensores de cada tablero eléctrico y la matriz 2x5 de
// computadoras por laboratorio.
// ============================================================

import type {
  Ambiente,
  AppState,
  ComputadoraLab,
  Pabellon,
  PabellonId,
  Piso,
  TipoAmbiente,
} from '../types'
import { seedTickets } from './seedTickets'

let secuencia = 0
const uid = (prefijo: string) => `${prefijo}-${(secuencia++).toString(36)}`

// Definición declarativa de cada piso: lista de [nombre, tipo].
interface DefPiso {
  nombre: string
  numero: number
  ambientes: Array<[string, TipoAmbiente]>
}

const aulas = (...numeros: number[]): Array<[string, TipoAmbiente]> =>
  numeros.map((n) => [`Aula ${n}`, 'aula'])

const DEFINICION: Record<PabellonId, { nombre: string; pisos: DefPiso[] }> = {
  antiguo: {
    nombre: 'Antiguo Pabellón',
    pisos: [
      {
        nombre: '1ER PISO',
        numero: 1,
        ambientes: [
          ['Oficina de Administración', 'oficina'],
          ['Oficina de Planeamiento', 'oficina'],
          ['Departamento Académico', 'oficina'],
          ...aulas(101, 102, 103, 104, 105, 106, 107, 108, 109),
        ],
      },
      {
        nombre: '2DO PISO',
        numero: 2,
        ambientes: [
          ['Oficina del Tercio Estudiantil', 'oficina'],
          ...aulas(201, 202, 203, 204, 205),
          ['Oficina de Decanato', 'oficina'],
        ],
      },
      {
        nombre: '3ER PISO',
        numero: 3,
        ambientes: [
          ['LAB-01', 'laboratorio'],
          ['LAB-02', 'laboratorio'],
          ['LAB-03', 'laboratorio'],
          ['Oficina de Vicedecanato Académico', 'oficina'],
          ['Soporte Técnico', 'oficina'],
          ['Unidad de Estadística e Informática', 'oficina'],
          ['Unidad de Matrícula', 'oficina'],
        ],
      },
    ],
  },
  nuevo: {
    nombre: 'Nuevo Pabellón',
    pisos: [
      {
        nombre: '1ER PISO',
        numero: 1,
        ambientes: [...aulas(101, 102, 103, 104, 105, 106, 107)],
      },
      {
        nombre: '2DO PISO',
        numero: 2,
        ambientes: [
          ...aulas(201, 202, 204),
          ['LAB-01', 'laboratorio'],
          ['LAB-02', 'laboratorio'],
          ['LAB-03', 'laboratorio'],
        ],
      },
      {
        nombre: '3ER PISO',
        numero: 3,
        ambientes: [
          ['Oficina de Vicedecanato de Posgrado', 'oficina'],
          ['LAB-04', 'laboratorio'],
          ['LAB-05', 'laboratorio'],
          ['LAB-06', 'laboratorio'],
        ],
      },
    ],
  },
}

// Genera las 20 computadoras de un laboratorio: dos columnas, cada una
// con cinco filas, y dos puestos por fila (2 x 5 x 2 = 20).
function construirComputadoras(
  lab: Ambiente,
  pabellonNombre: string,
  pisoNombre: string,
): ComputadoraLab[] {
  const lista: ComputadoraLab[] = []
  for (let columna = 1; columna <= 2; columna++) {
    for (let fila = 1; fila <= 5; fila++) {
      for (let puesto = 1; puesto <= 2; puesto++) {
        lista.push({
          id: uid('pc'),
          labId: lab.id,
          labNombre: lab.nombre,
          ubicacion: `${pabellonNombre} · ${pisoNombre} · ${lab.nombre}`,
          columna,
          fila,
          puesto,
          etiqueta: `C${columna}-F${fila}-P${puesto}`,
          fuente: 'Alimentación por Red',
          encendida: true,
          minutosRespaldo: 15,
          guardadoSeguro: false,
        })
      }
    }
  }
  return lista
}

export function construirEstadoInicial(): AppState {
  secuencia = 0
  const pabellones: Pabellon[] = []
  const computadoras: ComputadoraLab[] = []

  ;(Object.keys(DEFINICION) as PabellonId[]).forEach((pabId) => {
    const defPab = DEFINICION[pabId]
    const pisos: Piso[] = defPab.pisos.map((defPiso) => {
      const pisoId = uid('piso')
      const ambientes: Ambiente[] = defPiso.ambientes.map(([nombre, tipo]) => ({
        id: uid('amb'),
        nombre,
        tipo,
        pisoId,
      }))

      // Cada laboratorio genera su matriz de 20 computadoras.
      ambientes
        .filter((a) => a.tipo === 'laboratorio')
        .forEach((lab) =>
          computadoras.push(
            ...construirComputadoras(lab, defPab.nombre, defPiso.nombre),
          ),
        )

      const ubicacion = `${defPab.nombre} - Piso ${defPiso.numero}`
      const piso: Piso = {
        id: pisoId,
        pabellonId: pabId,
        nombre: defPiso.nombre,
        numero: defPiso.numero,
        ambientes,
        actuador: 'Inactivo',
        sensor: {
          sensor_id: `SEC_${pabId.toUpperCase()}_P${defPiso.numero}`,
          ubicacion,
          fluido_electrico: true,
          voltaje: 220,
        },
      }
      return piso
    })

    pabellones.push({ id: pabId, nombre: defPab.nombre, pisos })
  })

  return {
    pabellones,
    computadoras,
    tickets: seedTickets(),
    toasts: [],
    inicioPortal: Date.now(),
    reportesComunitarios: 128,
  }
}
