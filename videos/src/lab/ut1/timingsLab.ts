// Generated automatically by scripts/prepare-lab-audio.mjs — do not edit by hand.

export interface LabTimedTurn {
  file: string
  speaker: 'JORGITO' | 'PAQUITO'
  startFrame: number
  endFrame: number
  durationFrames: number
  startSec: number
  endSec: number
  subtitle: string
}

export interface LabSubtitleCue {
  speaker: 'JORGITO' | 'PAQUITO'
  startFrame: number
  text: string
}

export interface LabMarkers {
  tempAlertFrame: number
  doorOtStartFrame: number
  hatPopFrame: number
  boardOpenFrame: number
  thresholdsFrame: number
  kpiFrames: [number, number, number]
  evolutionFrame: number
  outroFrame: number
}

export interface LabTimingConfig {
  id: 'UT1Lab'
  slug: string
  bgmFile: string
  totalFrames: number
  totalSec: number
  turns: LabTimedTurn[]
  markers: LabMarkers
  cues: LabSubtitleCue[]
}

export const UT1_LAB_TIMINGS: LabTimingConfig = {
  "id": "UT1Lab",
  "slug": "ut1-it-ot",
  "bgmFile": "audio/lab/bgm-ut1-lab.wav",
  "totalFrames": 1756,
  "totalSec": 58.53,
  "turns": [
    {
      "file": "ut1-lab-01-jorgito",
      "speaker": "JORGITO",
      "startFrame": 20,
      "endFrame": 260,
      "durationFrames": 240,
      "startSec": 0.65,
      "endSec": 8.65,
      "subtitle": "Oye Paquito, si en esta quesería de Zamora todo huele tan bien, ¿qué problema hay con revisar la cámara a ojo de vez en cuando?"
    },
    {
      "file": "ut1-lab-02a-paquito",
      "speaker": "PAQUITO",
      "startFrame": 272,
      "endFrame": 623,
      "durationFrames": 351,
      "startSec": 9.07,
      "endSec": 20.75,
      "subtitle": "¡Ahí está el lío, Jorgito! En Quesería Artesanal Montes de Zamora, la supervisión manual dificulta detectar rápido condiciones desfavorables y pone en riesgo lotes enteros."
    },
    {
      "file": "ut1-lab-02b-paquito",
      "speaker": "PAQUITO",
      "startFrame": 631,
      "endFrame": 907,
      "durationFrames": 276,
      "startSec": 21.03,
      "endSec": 30.23,
      "subtitle": "Por eso en la UT1 analizamos el entorno OT, la cámara física, y el entorno IT, que recibe y muestra los datos."
    },
    {
      "file": "ut1-lab-03-jorgito",
      "speaker": "JORGITO",
      "startFrame": 918,
      "endFrame": 990,
      "durationFrames": 72,
      "startSec": 30.61,
      "endSec": 33.01,
      "subtitle": "¿Y qué números vigilamos ahí dentro?"
    },
    {
      "file": "ut1-lab-04-paquito",
      "speaker": "PAQUITO",
      "startFrame": 1001,
      "endFrame": 1690,
      "durationFrames": 689,
      "startSec": 33.35,
      "endSec": 56.31,
      "subtitle": "Tres umbrales iniciales: temperatura mayor de 12 °C, luz por encima de 50 por posibles aperturas de puerta y aceleración en Z de ±1500 mg por golpes o movimientos raros. Así protegemos cada lote artesanal. Tienes el análisis y el diagrama IT/OT en la web, apartado UT1."
    }
  ],
  "markers": {
    "tempAlertFrame": 440,
    "doorOtStartFrame": 631,
    "hatPopFrame": 790,
    "boardOpenFrame": 812,
    "thresholdsFrame": 999,
    "kpiFrames": [
      1055,
      1145,
      1264
    ],
    "evolutionFrame": 1445,
    "outroFrame": 1527
  },
  "cues": [
    {
      "speaker": "JORGITO",
      "startFrame": 0,
      "text": "Oye Paquito, si en esta quesería de Zamora todo huele tan bien, ¿qué problema hay con revisar la cámara a ojo de vez en cuando?"
    },
    {
      "speaker": "PAQUITO",
      "startFrame": 272,
      "text": "¡Ahí está el lío, Jorgito!"
    },
    {
      "speaker": "PAQUITO",
      "startFrame": 337,
      "text": "En Quesería Artesanal Montes de Zamora, la supervisión manual dificulta detectar rápido condiciones desfavorables y pone en riesgo lotes enteros."
    },
    {
      "speaker": "PAQUITO",
      "startFrame": 631,
      "text": "Por eso en la UT1 analizamos el entorno OT, la cámara física, y el entorno IT, que recibe y muestra los datos."
    },
    {
      "speaker": "JORGITO",
      "startFrame": 918,
      "text": "¿Y qué números vigilamos ahí dentro?"
    },
    {
      "speaker": "PAQUITO",
      "startFrame": 1001,
      "text": "Tres umbrales iniciales: temperatura mayor de 12 °C, luz por encima de 50 por posibles aperturas de puerta y aceleración en Z de ±1500 mg por golpes o movimientos raros."
    },
    {
      "speaker": "PAQUITO",
      "startFrame": 1445,
      "text": "Así protegemos cada lote artesanal."
    },
    {
      "speaker": "PAQUITO",
      "startFrame": 1527,
      "text": "Tienes el análisis y el diagrama IT/OT en la web, apartado UT1."
    }
  ]
}

export function getUT1LabSubtitle(frame: number): { speaker: 'JORGITO' | 'PAQUITO'; text: string } {
  let active = UT1_LAB_TIMINGS.cues[0]
  for (const cue of UT1_LAB_TIMINGS.cues) {
    if (frame >= cue.startFrame) {
      active = cue
    } else {
      break
    }
  }
  return { speaker: active.speaker, text: active.text }
}
