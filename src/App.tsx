import { useState } from 'react'
import { SmartcusProvider } from './store/SmartcusProvider'
import { Header } from './components/layout/Header'
import { ToastStack } from './components/layout/ToastStack'
import { MetricsBar } from './components/metrics/MetricsBar'
import { PublicDashboard } from './components/views/PublicDashboard'
import { ReportWizard } from './components/views/ReportWizard'
import { TicketsPanel } from './components/views/TicketsPanel'
import { LabDetail } from './components/views/LabDetail'
import { SimulationPanel } from './components/sim/SimulationPanel'
import type { Vista } from './types'

const TITULOS: Record<Vista, { titulo: string; sub: string }> = {
  dashboard: {
    titulo: 'Estado energético en tiempo real',
    sub: 'Vista pública para alumnos y docentes — evita traslados fallidos',
  },
  reportar: {
    titulo: 'Asistente de reporte de incidencias',
    sub: 'Flujo guiado sin fricciones para la comunidad FISI',
  },
  tickets: {
    titulo: 'Panel de administración de tickets',
    sub: 'Soporte Técnico y Unidad de Informática',
  },
  laboratorios: {
    titulo: 'Detalle de laboratorios',
    sub: 'Matriz de computadoras e interruptores de energía por puesto',
  },
}

function AppShell() {
  const [vista, setVista] = useState<Vista>('dashboard')
  const cabecera = TITULOS[vista]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <Header vista={vista} setVista={setVista} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            {cabecera.titulo}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {cabecera.sub}
          </p>
        </div>

        <MetricsBar />

        {vista === 'dashboard' && <PublicDashboard />}
        {vista === 'reportar' && <ReportWizard />}
        {vista === 'tickets' && <TicketsPanel />}
        {vista === 'laboratorios' && <LabDetail />}
      </main>

      <SimulationPanel />
      <ToastStack />

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-800">
        Smartcus FISI · Hackatón Transformagob 2026 — Desafío Nro. 2 "Sin luz no hay
        clases" · ISO 37120 / 37122
      </footer>
    </div>
  )
}

function App() {
  return (
    <SmartcusProvider>
      <AppShell />
    </SmartcusProvider>
  )
}

export default App
