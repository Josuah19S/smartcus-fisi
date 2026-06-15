# Smartcus FISI · Dashboard de Monitoreo Energético

Prototipo demo de un **dashboard de monitoreo energético en tiempo real** para la
Facultad de Ingeniería de Sistemas e Informática (**FISI** - UNMSM).

> **Hackatón Transformagob 2026 — Desafío Nro. 2: "Sin luz no hay clases".**
> Equipo **Smartcus**.

La aplicación simula, 100% en el lado del cliente, la telemetría IoT de los tableros
eléctricos de la facultad, el flujo de reporte de incidencias de la comunidad y la
activación automática de sistemas de respaldo (baterías / microrred) ante un corte de
fluido eléctrico. Está pensada para evitar **traslados fallidos** de los estudiantes a
aulas sin energía y para demostrar el cumplimiento de indicadores **ISO 37120 / 37122**.

---

## Tabla de contenidos

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Puesta en marcha](#puesta-en-marcha)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Arquitectura y lógica](#arquitectura-y-lógica)
  - [Modelo de datos](#modelo-de-datos)
  - [Estado global y flujo de acciones](#estado-global-y-flujo-de-acciones)
  - [Lógica del sensor y broadcast a actuadores](#lógica-del-sensor-y-broadcast-a-actuadores)
- [Vistas principales](#vistas-principales)
- [Indicadores ISO 37122](#indicadores-iso-37122)
- [Guion de demostración para el jurado](#guion-de-demostración-para-el-jurado)
- [Sistema de diseño](#sistema-de-diseño)

---

## Características

- **Sin inicio de sesión.** Arranca directamente en **Modo Demo** con datos operativos
  pre-cargados (tickets históricos, sensores y computadoras).
- **Tiempo real client-side.** Cada interacción (reportar, cerrar ticket, simular
  apagón) recalcula las métricas del dashboard al instante.
- **Cuatro vistas**: estado público, asistente de reporte, panel de soporte y panel de
  simulación flotante para el jurado.
- **Simulación de infraestructura física**: 2 pabellones, 6 pisos, sensores por tablero
  eléctrico y matrices de 20 computadoras (2 columnas × 5 filas × 2 puestos) por
  laboratorio.
- **Activación automática de respaldo**: ante un apagón, las computadoras de laboratorio
  conmutan a batería con cuenta regresiva de guardado seguro y se autogenera un ticket
  crítico por sensor.
- **Responsive mobile-first** con tema claro / oscuro.

## Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| UI | React 19 + TypeScript |
| Build / Dev | Vite 8 |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Estado | `useReducer` + Context API (sin librerías externas) |
| Lint | ESLint 10 + typescript-eslint |

No hay backend: toda la "lógica de servidor" está simulada en el reducer del cliente.

## Puesta en marcha

```bash
npm install      # instala dependencias
npm run dev      # servidor de desarrollo (Vite, HMR)
npm run build    # type-check (tsc -b) + build de producción
npm run preview  # sirve el build de producción
npm run lint     # ESLint
```

Requisitos: Node.js 20+.

## Estructura del repositorio

```
smartcus-fisi/
├── specs/
│   └── general.md                 Especificación funcional original del sistema
├── public/                        Activos estáticos servidos tal cual
├── index.html                     Punto de entrada HTML
├── src/
│   ├── main.tsx                   Bootstrap de React
│   ├── App.tsx                    Shell de la app: navegación entre vistas + layout
│   ├── index.css                  Tailwind + tema (paleta, animaciones)
│   │
│   ├── types/
│   │   └── index.ts               Tipos del dominio (infraestructura, tickets, IoT)
│   │
│   ├── data/
│   │   ├── infrastructure.ts      Construye el estado inicial (pabellones, pisos, PCs)
│   │   └── seedTickets.ts         Tickets de demostración pre-cargados
│   │
│   ├── store/
│   │   ├── reducer.ts             Lógica de negocio (backend simulado)
│   │   ├── context.ts             Definición del React Context
│   │   ├── SmartcusProvider.tsx   Provider: estado, tema y "latido" de baterías
│   │   └── useSmartcus.ts         Hook de acceso al estado global
│   │
│   ├── hooks/
│   │   └── useAhora.ts            Reloj para contadores en vivo (SLA, uptime, batería)
│   │
│   ├── utils/
│   │   ├── metrics.ts             Cálculo de indicadores ISO 37122
│   │   └── format.ts              Formato de duraciones y cuentas regresivas
│   │
│   └── components/
│       ├── ui/                    Primitivas: Card, Badge, Modal
│       ├── layout/                Header (navegación + tema) y ToastStack
│       ├── metrics/
│       │   └── MetricsBar.tsx     Barra con los 6 indicadores ISO
│       ├── views/
│       │   ├── PublicDashboard.tsx   Vista A — estado público
│       │   ├── ReportWizard.tsx      Vista B — asistente de reporte
│       │   ├── TicketsPanel.tsx      Vista C — panel de soporte
│       │   └── LabDetail.tsx         Detalle de laboratorio — matriz de PCs
│       └── sim/
│           └── SimulationPanel.tsx   Vista D — panel flotante del jurado
│
├── vite.config.ts                 Plugins de React y Tailwind
├── eslint.config.js
├── tsconfig*.json
└── package.json
```

## Arquitectura y lógica

La aplicación sigue un patrón **Flux** ligero: un único árbol de estado inmutable vive en
un `useReducer`, expuesto a toda la app vía Context. Las vistas son funciones puras del
estado; las interacciones únicamente **despachan acciones**, y el reducer concentra toda
la lógica de negocio (el "backend" simulado).

```
Componente (Vista) ──dispatch(Accion)──▶ reducer ──▶ nuevo AppState ──▶ re-render
        ▲                                                                   │
        └───────────────────── useSmartcus() ◀──────────────────────────────┘
```

### Modelo de datos

Jerarquía de infraestructura física (definida en `src/types/index.ts`):

```
Pabellon (antiguo | nuevo)
└── Piso  ── sensor: SensorTablero { sensor_id, ubicacion, fluido_electrico, voltaje }
         ── actuador: EstadoActuador (microrred / baterías del piso)
    └── Ambiente (aula | oficina | laboratorio)

ComputadoraLab   20 por laboratorio = 2 columnas x 5 filas x 2 puestos
                 fuente: "Alimentación por Red" | "...por Batería de Respaldo"
                 minutosRespaldo (cuenta regresiva), guardadoSeguro

Ticket           estado, prioridad, SLA (createdAt/closedAt), satisfaccion (ISO 57),
                 flag `automatico` para los generados por sensor
```

El estado inicial se genera de forma declarativa en `src/data/infrastructure.ts` a partir
del esquema de ubicaciones de la especificación (Antiguo Pabellón: 3 pisos; Nuevo
Pabellón: 3 pisos; cada laboratorio con sus 20 computadoras).

### Estado global y flujo de acciones

Acciones manejadas por `src/store/reducer.ts`:

| Acción | Efecto |
| --- | --- |
| `SUBMIT_REPORT` | Crea un ticket desde el asistente, incrementa el contador de participación y lanza un toast de confirmación. |
| `TOMAR_TICKET` | Pasa un ticket de *Abierto* a *En Atención*. |
| `CLOSE_TICKET` | Cierra el ticket, registra la satisfacción (1–10) y congela su SLA. |
| `SET_FLUIDO` | Corta/restaura el fluido de un piso concreto (control manual). |
| `TOGGLE_PC_FUENTE` | Conmuta el interruptor de energía secundario de una computadora (Red ↔ Batería). |
| `SIMULAR_APAGON_ANTIGUO_P3` | Disparador estrella de la demo (ver abajo). |
| `RESTAURAR_TODO` | Devuelve todos los pisos a *Alimentación por Red*. |
| `TICK_BATERIA` | "Latido" que descarga progresivamente las baterías activas. |
| `ADD_TOAST` / `DISMISS_TOAST` | Notificaciones flotantes. |

Los contadores en vivo (SLA corriendo, uptime, cuenta regresiva de batería) no se guardan
en el estado: se **derivan** comparando marcas de tiempo contra un reloj (`useAhora`) que
se refresca cada segundo. Las métricas ISO se calculan en `src/utils/metrics.ts`.

### Lógica del sensor y broadcast a actuadores

Replica la **Sección 7** de la especificación. Cada piso publica un estado JSON tipo:

```json
{
  "sensor_id": "SEC_ANTIGUO_P3",
  "ubicacion": "Antiguo Pabellón - Piso 3",
  "fluido_electrico": true,
  "voltaje": 220
}
```

Cuando `fluido_electrico` pasa a `false`, la función `aplicarFluido` del reducer actúa
como **event listener** y hace un *broadcast* a los actuadores del piso:

1. El **actuador de seguridad** del piso pasa a `"Activo - Suministrando Energía de
   Emergencia"` y el voltaje cae a 0 V.
2. Las **computadoras de los laboratorios** de ese piso conmutan a
   `"Alimentación por Batería de Respaldo"`, permanecen encendidas e inician el
   **guardado seguro** con una cuenta regresiva de 15:00 minutos.
3. Se **autogenera un ticket crítico** (`automatico: true`) atribuido al sensor IoT, sin
   intervención humana.

Al restaurar el fluido, las computadoras vuelven a *Alimentación por Red* y los tickets
automáticos abiertos pasan a *En Atención*.

## Vistas principales

| Vista | Archivo | Para quién | Qué hace |
| --- | --- | --- | --- |
| **A · Estado Público** | `views/PublicDashboard.tsx` | Alumnos / docentes | Cuadrícula de pabellones y pisos con su estado energético, voltaje y microrred. **Banner de urgencia** cuando un piso pierde energía y cuenta regresiva de batería por laboratorio. |
| **B · Asistente de Reportes** | `views/ReportWizard.tsx` | Comunidad FISI | Formulario guiado en 4 pasos (Pabellón → Piso → Ambiente → Dispositivo/Falla). Al enviar, notifica "Alerta enviada a Soporte Técnico y a la Unidad de Informática". |
| **C · Panel de Tickets** | `views/TicketsPanel.tsx` | Soporte Técnico | Tabla de incidencias con **contador de SLA en tiempo real**. Botón *Cerrar Incidencia* que abre el modal de **encuesta de satisfacción ISO 57 (1–10)**. |
| **D · Panel de Simulación** | `sim/SimulationPanel.tsx` | Jurado | Panel flotante con disparadores de eventos: apagón del Antiguo P3, control manual de cada tablero y restauración global. |
| **Detalle de Laboratorio** | `views/LabDetail.tsx` | Soporte / jurado | Reconstruye la sala (2 columnas × 5 filas × 2 puestos = 20 PCs) con el **interruptor de energía secundario por computadora** (Red ↔ Batería), cuenta regresiva de respaldo y resumen de estados. |

## Indicadores ISO 37122

Calculados en tiempo real en la barra superior (`metrics/MetricsBar.tsx`):

| Indicador | Métrica mostrada |
| --- | --- |
| **Ind. 4** — Eficiencia operativa | Tiempo promedio de respuesta (SLA) en horas + incidencias en curso. |
| **Ind. 58** — Inteligencia y conectividad | % de procesos administrativos digitalizados. |
| **Ind. 57** — Inteligencia y conectividad | Índice de satisfacción tecnológica (promedio 1–10 de las encuestas). |
| **Ind. 5** — Eficiencia operativa | % de espacios con sensores inteligentes. |
| **24/7** — Disponibilidad | Uptime del portal. |
| **Participación** | Contador en vivo de reportes de la comunidad. |

## Guion de demostración para el jurado

1. Abrir la **Vista A** (Estado Público): todos los pisos en verde / operativos.
2. En el **Panel de Simulación** (abajo a la izquierda), pulsar
   **"Simular Apagón — Antiguo Pabellón · Piso 3"**.
3. Observar en milisegundos:
   - El piso afectado se vuelve **amarillo de alerta** y se levanta el **banner de
     urgencia**.
   - Las **60 computadoras** de LAB-01/02/03 entran en **batería de respaldo** con su
     cuenta regresiva de guardado seguro.
   - En la **Vista C** aparece un **ticket crítico autogenerado** por el sensor.
4. En la **Vista C**, cerrar una incidencia y calificar la atención (encuesta ISO 57):
   el indicador de satisfacción se actualiza al instante.
5. Pulsar **"Restaurar fluido eléctrico"** para volver al estado normal.

## Sistema de diseño

- **Paleta**: Azul Eléctrico (primario / acciones), Amarillo (alertas / estados), Gris
  Pizarra / Blanco (fondos / bordes).
- **Tema** claro / oscuro conmutable desde la cabecera.
- **Mobile-first** con utilidades de Tailwind; tokens de color y animaciones
  (`pulse-alert`, `slide-in`) definidos en `src/index.css`.
- Estilo profesional **sin emojis** en botones ni textos.

---

Proyecto generado a partir de la especificación en
[`specs/general.md`](./specs/general.md).
