import { UNIT_TIMINGS } from './timings'

export type SubtitleUnit = 'UT1' | 'UT2' | 'UT3'

interface CueSpec {
  turn: number
  /** Seconds from the start of that spoken turn. */
  at: number
  text: string
}

// On-screen cues are exact excerpts of the recorded voice script (same text as
// src/timings.ts). Offsets follow the pauses measured on each public/audio turn.
const CUES: Record<SubtitleUnit, CueSpec[]> = {
  UT1: [
    {
      turn: 0,
      at: 0,
      text: 'Oye Paquito, si en esta quesería de Zamora todo huele tan bien, ¿qué problema hay con revisar la cámara a ojo de vez en cuando?',
    },
    { turn: 1, at: 0, text: '¡Ahí está el lío, Jorgito!' },
    {
      turn: 1,
      at: 1.64,
      text: 'En Quesería Artesanal Montes de Zamora, la supervisión manual dificulta detectar rápido condiciones desfavorables y pone en riesgo lotes enteros.',
    },
    {
      turn: 1,
      at: 11.2,
      text: 'Por eso en la UT1 analizamos el entorno OT, la cámara física, y el entorno IT, que recibe y muestra los datos.',
    },
    { turn: 2, at: 0, text: '¿Y qué números vigilamos ahí dentro?' },
    {
      turn: 3,
      at: 0,
      text: 'Tres umbrales iniciales: temperatura mayor de 12 °C, luz por encima de 50 por posibles aperturas de puerta y aceleración en Z de ±1500 mg por golpes o movimientos raros.',
    },
    { turn: 3, at: 14.46, text: 'Así protegemos cada lote artesanal.' },
    { turn: 3, at: 18.21, text: 'Tienes el análisis y el diagrama IT/OT en la web, apartado UT1.' },
  ],
  UT2: [
    { turn: 0, at: 0, text: '¡Uy!' },
    {
      turn: 0,
      at: 0.6,
      text: 'Empujé la puerta azul un segundo y la plaquita de la pared se puso roja con una equis.',
    },
    { turn: 0, at: 5.64, text: '¿Qué acaba de pasar?' },
    {
      turn: 1,
      at: 0,
      text: 'En la UT1 teníamos los umbrales en papel, pero faltaba un nodo físico autónomo.',
    },
    {
      turn: 1,
      at: 6.45,
      text: 'En la UT2 añadimos una BBC micro:bit v2 programada en MakeCode como nodo Edge Computing, en su carcasa de PLA.',
    },
    {
      turn: 1,
      at: 15,
      text: 'Al arrancar abre USB serie a 115200 baudios, toca dos veces su melodía de bienvenida y mide cada 2000 ms temperatura, luz y eje Z.',
    },
    { turn: 2, at: 0, text: 'Evalúa cada sensor por separado:' },
    { turn: 2, at: 1.9, text: '> 12 °C muestra Ghost;' },
    { turn: 2, at: 4.25, text: 'luz > 50 (umbral provisional) muestra Tortoise;' },
    { turn: 2, at: 8.53, text: 'y ±1500 mg en Z muestra Sad.' },
    { turn: 2, at: 12.5, text: 'Si cualquiera salta, activa P0 y fija el icono general No;' },
    { turn: 2, at: 17.34, text: 'si todo va bien, apaga P0 y limpia la pantalla.' },
    { turn: 3, at: 0, text: '¿Y manda un mensaje al ordenador?' },
    {
      turn: 4,
      at: 0,
      text: 'Sí: cada dos segundos envía una línea JSON con temp, lux, acc y alert (0 o 1).',
    },
    { turn: 4, at: 6.37, text: 'Así la cámara responde al instante sin Internet.' },
    { turn: 4, at: 9.89, text: 'Tienes main.ts y los STL en la sección UT2 de la web.' },
  ],
  UT3: [
    { turn: 0, at: 0, text: 'Muy bien, Paquito, la micro:bit manda líneas JSON por USB,' },
    { turn: 0, at: 5.86, text: 'pero ¿quién guarda todo eso si nadie está mirando la pantalla?' },
    {
      turn: 1,
      at: 0,
      text: 'En la UT2 teníamos alertas locales y salida serie, pero faltaban gráficas e histórico.',
    },
    {
      turn: 1,
      at: 5.83,
      text: 'En la UT3 creamos un panel web con Web Serial, Chart.js y Supabase en Irlanda (UE).',
    },
    { turn: 1, at: 12, text: 'El flujo cruza cuatro capas: Mist, Edge, Fog y Cloud.' },
    {
      turn: 1,
      at: 16.15,
      text: 'En Chrome, Edge o Brave abre el puerto a 115200 baudios, o usa modo simulación, y validarTrama descarta líneas malformadas.',
    },
    {
      turn: 2,
      at: 0,
      text: 'Con tramas válidas, actualiza los cuatro indicadores y la gráfica de temperatura y luz en Chart.js local hasta 30 puntos.',
    },
    {
      turn: 2,
      at: 8.11,
      text: 'Después envía cada registro por HTTPS a telemetria en Supabase, con created_at del servidor y RLS (anon solo inserta y lee).',
    },
    {
      turn: 2,
      at: 20.57,
      text: 'Así pasamos de ~1500 EUR en servidor local a 0 EUR en piloto gratis, sin datos personales.',
    },
    { turn: 2, at: 26.83, text: 'Pruébalo en el Monitor UT3.' },
  ],
}

export interface SubtitleCue {
  speaker: 'JORGITO' | 'PAQUITO'
  text: string
}

export function getSubtitle(unit: SubtitleUnit, frame: number): SubtitleCue {
  const turns = UNIT_TIMINGS[unit].turns
  let active: SubtitleCue | null = null

  for (const spec of CUES[unit]) {
    const turn = turns[spec.turn]
    const startFrame = turn.startFrame + Math.round(spec.at * 30)
    if (frame >= startFrame) {
      active = { speaker: turn.speaker, text: spec.text }
    } else {
      break
    }
  }

  if (active) return active
  const first = CUES[unit][0]
  return { speaker: turns[first.turn].speaker, text: first.text }
}
