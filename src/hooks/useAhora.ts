import { useEffect, useState } from 'react'

// Devuelve la marca de tiempo actual y la refresca en intervalos, para
// alimentar los contadores en vivo (SLA, uptime, cuenta regresiva).
export function useAhora(intervaloMs = 1000): number {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), intervaloMs)
    return () => window.clearInterval(id)
  }, [intervaloMs])
  return ahora
}
