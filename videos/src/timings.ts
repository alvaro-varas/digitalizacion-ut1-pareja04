// Generated automatically by scripts/prepare-audio.mjs — do not edit by hand.

export interface TimedTurn {
  file: string
  speaker: 'JORGITO' | 'PAQUITO'
  startFrame: number
  endFrame: number
  durationFrames: number
  startSec: number
  endSec: number
  subtitle: string
}

export interface UnitTiming {
  id: 'UT1' | 'UT2' | 'UT3'
  slug: string
  bgmFile: string
  totalFrames: number
  totalSec: number
  turns: TimedTurn[]
}

export const UNIT_TIMINGS: Record<'UT1' | 'UT2' | 'UT3', UnitTiming> = {
  "UT1": {
    "id": "UT1",
    "slug": "ut1-it-ot",
    "bgmFile": "audio/bgm-ut1.wav",
    "totalFrames": 1725,
    "totalSec": 57.5,
    "turns": [
      {
        "file": "ut1-01-jorgito",
        "speaker": "JORGITO",
        "startFrame": 20,
        "endFrame": 244,
        "durationFrames": 224,
        "startSec": 0.65,
        "endSec": 8.09,
        "subtitle": "Oye Paquito, si en esta quesería de Zamora todo huele tan bien, ¿qué problema hay con revisar la cámara a ojo de vez en cuando?"
      },
      {
        "file": "ut1-02-paquito",
        "speaker": "PAQUITO",
        "startFrame": 256,
        "endFrame": 840,
        "durationFrames": 584,
        "startSec": 8.54,
        "endSec": 27.98,
        "subtitle": "¡Ahí está el lío, Jorgito! En Quesería Artesanal Montes de Zamora, la supervisión manual dificulta detectar rápido condiciones desfavorables y pone en riesgo lotes enteros. Por eso en la UT1 analizamos el entorno OT, la cámara física, y el entorno IT, que recibe y muestra los datos."
      },
      {
        "file": "ut1-03-jorgito",
        "speaker": "JORGITO",
        "startFrame": 851,
        "endFrame": 921,
        "durationFrames": 70,
        "startSec": 28.38,
        "endSec": 30.7,
        "subtitle": "¿Y qué números vigilamos ahí dentro?"
      },
      {
        "file": "ut1-04-paquito",
        "speaker": "PAQUITO",
        "startFrame": 932,
        "endFrame": 1660,
        "durationFrames": 728,
        "startSec": 31.05,
        "endSec": 55.29,
        "subtitle": "Tres umbrales iniciales: temperatura mayor de 12 °C, luz por encima de 50 por posibles aperturas de puerta y aceleración en Z de ±1500 mg por golpes o movimientos raros. Así protegemos cada lote artesanal. Tienes el análisis y el diagrama IT/OT en la web, apartado UT1."
      }
    ]
  },
  "UT2": {
    "id": "UT2",
    "slug": "ut2-thd-microbit",
    "bgmFile": "audio/bgm-ut2.wav",
    "totalFrames": 2303,
    "totalSec": 76.77,
    "turns": [
      {
        "file": "ut2-01-jorgito",
        "speaker": "JORGITO",
        "startFrame": 26,
        "endFrame": 245,
        "durationFrames": 219,
        "startSec": 0.85,
        "endSec": 8.13,
        "subtitle": "¡Uy! Empujé la puerta azul un segundo y la plaquita de la pared se puso roja con una equis. ¿Qué acaba de pasar?"
      },
      {
        "file": "ut2-02-paquito",
        "speaker": "PAQUITO",
        "startFrame": 257,
        "endFrame": 1047,
        "durationFrames": 790,
        "startSec": 8.58,
        "endSec": 34.9,
        "subtitle": "En la UT1 teníamos los umbrales en papel, pero faltaba un nodo físico autónomo. En la UT2 añadimos una BBC micro:bit v2 programada en MakeCode como nodo Edge Computing, en su carcasa de PLA. Al arrancar abre USB serie a 115200 baudios, toca dos veces su melodía de bienvenida y mide cada 2000 ms temperatura, luz y eje Z."
      },
      {
        "file": "ut2-03-paquito",
        "speaker": "PAQUITO",
        "startFrame": 1058,
        "endFrame": 1692,
        "durationFrames": 634,
        "startSec": 35.25,
        "endSec": 56.37,
        "subtitle": "Evalúa cada sensor por separado: > 12 °C muestra Ghost; luz > 50 (umbral provisional) muestra Tortoise; y ±1500 mg en Z muestra Sad. Si cualquiera salta, activa P0 y fija el icono general No; si todo va bien, apaga P0 y limpia la pantalla."
      },
      {
        "file": "ut2-04-jorgito",
        "speaker": "JORGITO",
        "startFrame": 1702,
        "endFrame": 1772,
        "durationFrames": 70,
        "startSec": 56.72,
        "endSec": 59.04,
        "subtitle": "¿Y manda un mensaje al ordenador?"
      },
      {
        "file": "ut2-05-paquito",
        "speaker": "PAQUITO",
        "startFrame": 1780,
        "endFrame": 2236,
        "durationFrames": 456,
        "startSec": 59.34,
        "endSec": 74.54,
        "subtitle": "Sí: cada dos segundos envía una línea JSON con temp, lux, acc y alert (0 o 1). Así la cámara responde al instante sin Internet. Tienes main.ts y los STL en la sección UT2 de la web."
      }
    ]
  },
  "UT3": {
    "id": "UT3",
    "slug": "ut3-cloud-dashboard",
    "bgmFile": "audio/bgm-ut3.wav",
    "totalFrames": 2160,
    "totalSec": 72,
    "turns": [
      {
        "file": "ut3-01-jorgito",
        "speaker": "JORGITO",
        "startFrame": 20,
        "endFrame": 301,
        "durationFrames": 281,
        "startSec": 0.65,
        "endSec": 10.01,
        "subtitle": "Muy bien, Paquito, la micro:bit manda líneas JSON por USB, pero ¿quién guarda todo eso si nadie está mirando la pantalla?"
      },
      {
        "file": "ut3-02-paquito",
        "speaker": "PAQUITO",
        "startFrame": 314,
        "endFrame": 1195,
        "durationFrames": 881,
        "startSec": 10.46,
        "endSec": 39.82,
        "subtitle": "En la UT2 teníamos alertas locales y salida serie, pero faltaban gráficas e histórico. En la UT3 creamos un panel web con Web Serial, Chart.js y Supabase en Irlanda (UE). El flujo cruza cuatro capas: Mist, Edge, Fog y Cloud. En Chrome, Edge o Brave abre el puerto a 115200 baudios, o usa modo simulación, y validarTrama descarta líneas malformadas."
      },
      {
        "file": "ut3-03-paquito",
        "speaker": "PAQUITO",
        "startFrame": 1205,
        "endFrame": 2093,
        "durationFrames": 888,
        "startSec": 40.17,
        "endSec": 69.77,
        "subtitle": "Con tramas válidas, actualiza los cuatro indicadores y la gráfica de temperatura y luz en Chart.js local hasta 30 puntos. Después envía cada registro por HTTPS a telemetria en Supabase, con created_at del servidor y RLS (anon solo inserta y lee). Así pasamos de ~1500 EUR en servidor local a 0 EUR en piloto gratis, sin datos personales. Pruébalo en el Monitor UT3."
      }
    ]
  }
}
