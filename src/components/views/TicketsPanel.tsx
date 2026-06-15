import { useState } from 'react'
import { useSmartcus } from '../../store/useSmartcus'
import { useAhora } from '../../hooks/useAhora'
import { formatDuracion } from '../../utils/format'
import { Card, CardHeader } from '../ui/Card'
import { Badge, BadgeEstado, BadgePrioridad } from '../ui/Badge'
import { Modal } from '../ui/Modal'
import type { Ticket } from '../../types'

// Contador de SLA: corre en vivo mientras la incidencia no esté cerrada.
function ContadorSLA({ ticket, ahora }: { ticket: Ticket; ahora: number }) {
  const fin = ticket.closedAt ?? ahora
  const transcurrido = fin - ticket.createdAt
  const excedido = transcurrido > 2 * 3_600_000 && ticket.estado !== 'Cerrado'
  return (
    <span
      className={
        'font-mono text-sm font-semibold tabular-nums ' +
        (ticket.estado === 'Cerrado'
          ? 'text-slate-400'
          : excedido
            ? 'text-red-600 dark:text-red-400'
            : 'text-electric-600 dark:text-electric-300')
      }
    >
      {formatDuracion(transcurrido)}
    </span>
  )
}

// Modal de la encuesta de satisfacción ISO 57 (escala 1..10).
function EncuestaModal({
  ticket,
  onClose,
}: {
  ticket: Ticket
  onClose: () => void
}) {
  const { dispatch } = useSmartcus()
  const [valor, setValor] = useState<number | null>(null)

  return (
    <Modal abierto onClose={onClose} titulo="Cerrar incidencia">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Encuesta de satisfacción tecnológica (ISO 37122 · Indicador 57). Califique la
        atención de la incidencia <span className="font-semibold">{ticket.id}</span>.
      </p>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setValor(n)}
            className={
              'rounded-lg border py-2 text-sm font-semibold transition ' +
              (valor === n
                ? 'border-electric-500 bg-electric-600 text-white'
                : 'border-slate-200 text-slate-700 hover:border-electric-400 dark:border-slate-600 dark:text-slate-200')
            }
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-3 flex justify-between text-[11px] text-slate-400">
        <span>1 · Muy insatisfecho</span>
        <span>10 · Muy satisfecho</span>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={valor == null}
          onClick={() => {
            if (valor == null) return
            dispatch({ type: 'CLOSE_TICKET', ticketId: ticket.id, satisfaccion: valor })
            onClose()
          }}
          className="rounded-lg bg-electric-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-electric-700 disabled:opacity-40"
        >
          Confirmar cierre
        </button>
      </div>
    </Modal>
  )
}

export function TicketsPanel() {
  const { state, dispatch } = useSmartcus()
  const ahora = useAhora(1000)
  const [encuesta, setEncuesta] = useState<Ticket | null>(null)

  const abiertos = state.tickets.filter((t) => t.estado !== 'Cerrado')
  const ordenados = [...state.tickets].sort((a, b) => {
    if ((a.estado === 'Cerrado') !== (b.estado === 'Cerrado')) {
      return a.estado === 'Cerrado' ? 1 : -1
    }
    return b.createdAt - a.createdAt
  })

  return (
    <Card>
      <CardHeader
        titulo="Cola de Soporte Técnico y Unidad de Informática"
        subtitulo="Backend simulado de incidencias con SLA en tiempo real"
        accion={
          <div className="flex gap-2">
            <Badge tono="alert">{abiertos.length} en cola</Badge>
            <Badge tono="success">
              {state.tickets.length - abiertos.length} resueltos
            </Badge>
          </div>
        }
      />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-700">
            <tr>
              <th className="px-4 py-3 font-semibold">Ticket</th>
              <th className="px-4 py-3 font-semibold">Ubicación</th>
              <th className="px-4 py-3 font-semibold">Dispositivo / Falla</th>
              <th className="px-4 py-3 font-semibold">Prioridad</th>
              <th className="px-4 py-3 font-semibold">Estado</th>
              <th className="px-4 py-3 font-semibold">SLA</th>
              <th className="px-4 py-3 font-semibold text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {ordenados.map((t) => (
              <tr
                key={t.id}
                className={
                  'border-b border-slate-100 last:border-0 dark:border-slate-700/60 ' +
                  (t.prioridad === 'Crítica' && t.estado !== 'Cerrado'
                    ? 'bg-red-50/60 dark:bg-red-500/5'
                    : '')
                }
              >
                <td className="px-4 py-3">
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {t.id}
                  </span>
                  {t.automatico && (
                    <span className="mt-0.5 block text-[10px] font-medium uppercase text-red-500">
                      Auto · Sensor IoT
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                  <span className="block font-medium text-slate-800 dark:text-slate-100">
                    {t.ambienteNombre}
                  </span>
                  <span className="text-xs text-slate-400">
                    {t.pabellonNombre} · {t.pisoNombre}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                  <span className="block">{t.dispositivo}</span>
                  <span className="text-xs text-slate-400">{t.tipoFalla}</span>
                </td>
                <td className="px-4 py-3">
                  <BadgePrioridad prioridad={t.prioridad} />
                </td>
                <td className="px-4 py-3">
                  <BadgeEstado estado={t.estado} />
                </td>
                <td className="px-4 py-3">
                  <ContadorSLA ticket={t} ahora={ahora} />
                </td>
                <td className="px-4 py-3 text-right">
                  {t.estado === 'Cerrado' ? (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      {t.satisfaccion}/10
                    </span>
                  ) : (
                    <div className="flex justify-end gap-1.5">
                      {t.estado === 'Abierto' && (
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: 'TOMAR_TICKET', ticketId: t.id })
                          }
                          className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                          Atender
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEncuesta(t)}
                        className="rounded-md bg-electric-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-electric-700"
                      >
                        Cerrar Incidencia
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {encuesta && (
        <EncuestaModal ticket={encuesta} onClose={() => setEncuesta(null)} />
      )}
    </Card>
  )
}
