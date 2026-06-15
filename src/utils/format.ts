// Utilidades de formato para contadores y duraciones en vivo.

// Convierte milisegundos a "HH:MM:SS" para los contadores de SLA.
export function formatDuracion(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

// Convierte minutos decimales a "MM:SS" (cuenta regresiva de batería).
export function formatMinutos(minutos: number): string {
  const total = Math.max(0, Math.round(minutos * 60))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function formatHoras(ms: number): string {
  return (ms / 3_600_000).toFixed(1)
}
