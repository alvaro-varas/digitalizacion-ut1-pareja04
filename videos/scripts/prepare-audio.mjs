import { execFileSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const videosDir = path.resolve(scriptDir, '..')
const repoRoot = path.resolve(videosDir, '..')
const rawDir = path.join(videosDir, '.local', 'raw-audio')
const pubAudioDir = path.join(videosDir, 'public', 'audio')
const vttDir = path.join(repoRoot, 'web', 'public', 'videos')
const FPS = 30

const UNITS = [
  {
    id: 'UT1',
    slug: 'ut1-it-ot',
    musicOffsetSec: 0,
    introPadSec: 0.65,
    outroPadSec: 2.2,
    turns: [
      {
        file: 'ut1-01-jorgito',
        speaker: 'JORGITO',
        gapBefore: 0,
        subtitle:
          'Oye Paquito, si en esta quesería de Zamora todo huele tan bien, ¿qué problema hay con revisar la cámara a ojo de vez en cuando?',
      },
      {
        file: 'ut1-02-paquito',
        speaker: 'PAQUITO',
        gapBefore: 0.45,
        subtitle:
          '¡Ahí está el lío, Jorgito! En Quesería Artesanal Montes de Zamora, la supervisión manual dificulta detectar rápido condiciones desfavorables y pone en riesgo lotes enteros. Por eso en la UT1 analizamos el entorno OT, la cámara física, y el entorno IT, que recibe y muestra los datos.',
      },
      {
        file: 'ut1-03-jorgito',
        speaker: 'JORGITO',
        gapBefore: 0.4,
        subtitle: '¿Y qué números vigilamos ahí dentro?',
      },
      {
        file: 'ut1-04-paquito',
        speaker: 'PAQUITO',
        gapBefore: 0.35,
        subtitle:
          'Tres umbrales iniciales: temperatura mayor de 12 °C, luz por encima de 50 por posibles aperturas de puerta y aceleración en Z de ±1500 mg por golpes o movimientos raros. Así protegemos cada lote artesanal. Tienes el análisis y el diagrama IT/OT en la web, apartado UT1.',
      },
    ],
  },
  {
    id: 'UT2',
    slug: 'ut2-thd-microbit',
    musicOffsetSec: 28,
    introPadSec: 0.85,
    outroPadSec: 2.2,
    turns: [
      {
        file: 'ut2-01-jorgito',
        speaker: 'JORGITO',
        gapBefore: 0,
        subtitle:
          '¡Uy! Empujé la puerta azul un segundo y la plaquita de la pared se puso roja con una equis. ¿Qué acaba de pasar?',
      },
      {
        file: 'ut2-02-paquito',
        speaker: 'PAQUITO',
        gapBefore: 0.45,
        subtitle:
          'En la UT1 teníamos los umbrales en papel, pero faltaba un nodo físico autónomo. En la UT2 añadimos una BBC micro:bit v2 programada en MakeCode como nodo Edge Computing, en su carcasa de PLA. Al arrancar abre USB serie a 115200 baudios, toca dos veces su melodía de bienvenida y mide cada 2000 ms temperatura, luz y eje Z.',
      },
      {
        file: 'ut2-03-paquito',
        speaker: 'PAQUITO',
        gapBefore: 0.35,
        subtitle:
          'Evalúa cada sensor por separado: > 12 °C muestra Ghost; luz > 50 (umbral provisional) muestra Tortoise; y ±1500 mg en Z muestra Sad. Si cualquiera salta, activa P0 y fija el icono general No; si todo va bien, apaga P0 y limpia la pantalla.',
      },
      {
        file: 'ut2-04-jorgito',
        speaker: 'JORGITO',
        gapBefore: 0.35,
        subtitle: '¿Y manda un mensaje al ordenador?',
      },
      {
        file: 'ut2-05-paquito',
        speaker: 'PAQUITO',
        gapBefore: 0.3,
        subtitle:
          'Sí: cada dos segundos envía una línea JSON con temp, lux, acc y alert (0 o 1). Así la cámara responde al instante sin Internet. Tienes main.ts y los STL en la sección UT2 de la web.',
      },
    ],
  },
  {
    id: 'UT3',
    slug: 'ut3-cloud-dashboard',
    musicOffsetSec: 58,
    introPadSec: 0.65,
    outroPadSec: 2.2,
    turns: [
      {
        file: 'ut3-01-jorgito',
        speaker: 'JORGITO',
        gapBefore: 0,
        subtitle:
          'Muy bien, Paquito, la micro:bit manda líneas JSON por USB, pero ¿quién guarda todo eso si nadie está mirando la pantalla?',
      },
      {
        file: 'ut3-02-paquito',
        speaker: 'PAQUITO',
        gapBefore: 0.45,
        subtitle:
          'En la UT2 teníamos alertas locales y salida serie, pero faltaban gráficas e histórico. En la UT3 creamos un panel web con Web Serial, Chart.js y Supabase en Irlanda (UE). El flujo cruza cuatro capas: Mist, Edge, Fog y Cloud. En Chrome, Edge o Brave abre el puerto a 115200 baudios, o usa modo simulación, y validarTrama descarta líneas malformadas.',
      },
      {
        file: 'ut3-03-paquito',
        speaker: 'PAQUITO',
        gapBefore: 0.35,
        subtitle:
          'Con tramas válidas, actualiza los cuatro indicadores y la gráfica de temperatura y luz en Chart.js local hasta 30 puntos. Después envía cada registro por HTTPS a telemetria en Supabase, con created_at del servidor y RLS (anon solo inserta y lee). Así pasamos de ~1500 EUR en servidor local a 0 EUR en piloto gratis, sin datos personales. Pruébalo en el Monitor UT3.',
      },
    ],
  },
]

function formatVttTime(seconds) {
  const totalMs = Math.max(0, Math.round(seconds * 1000))
  const h = Math.floor(totalMs / 3600000)
  const m = Math.floor((totalMs % 3600000) / 60000)
  const s = Math.floor((totalMs % 60000) / 1000)
  const ms = totalMs % 1000
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(3, '0')}`
}

function splitCueChunks(text, maxLen = 92) {
  const words = text.split(' ')
  const chunks = []
  let current = ''
  for (const w of words) {
    if (!current) {
      current = w
    } else if ((current + ' ' + w).length <= maxLen) {
      current += ' ' + w
    } else {
      chunks.push(current)
      current = w
    }
  }
  if (current) chunks.push(current)
  return chunks
}

function probeDuration(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' },
  ).trim()
  return Number(out)
}

async function main() {
  await mkdir(pubAudioDir, { recursive: true })
  await mkdir(vttDir, { recursive: true })

  const musicSrc = path.join(rawDir, 'music-full.mp3')
  const exported = {}

  for (const unit of UNITS) {
    let cursorSec = unit.introPadSec
    const resolvedTurns = []
    const vttLines = ['WEBVTT', '']

    for (const turn of unit.turns) {
      const inMp3 = path.join(rawDir, `${turn.file}.mp3`)
      const outWav = path.join(pubAudioDir, `${turn.file}.wav`)
      execFileSync(
        'ffmpeg',
        ['-y', '-i', inMp3, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '2', outWav, '-loglevel', 'error'],
      )
      const durSec = probeDuration(outWav)
      cursorSec += turn.gapBefore
      const startSec = cursorSec
      const endSec = startSec + durSec
      const startFrame = Math.round(startSec * FPS)
      const durationFrames = Math.ceil(durSec * FPS)

      resolvedTurns.push({
        file: turn.file,
        speaker: turn.speaker,
        startFrame,
        endFrame: startFrame + durationFrames,
        durationFrames,
        startSec: Number(startSec.toFixed(3)),
        endSec: Number(endSec.toFixed(3)),
        subtitle: turn.subtitle,
      })

      // Emit readable <= 92 char WebVTT cues proportional to character share
      const chunks = splitCueChunks(turn.subtitle, 96)
      const totalChars = chunks.reduce((acc, c) => acc + c.length, 0)
      let cueCursor = startSec
      chunks.forEach((chunk, ci) => {
        const share = chunk.length / Math.max(1, totalChars)
        const cueEnd = ci === chunks.length - 1 ? endSec : cueCursor + durSec * share
        vttLines.push(`${formatVttTime(cueCursor)} --> ${formatVttTime(cueEnd)}`)
        vttLines.push(`${turn.speaker === 'JORGITO' ? 'Jorgito' : 'Paquito'}: ${chunk}`)
        vttLines.push('')
        cueCursor = cueEnd
      })

      cursorSec = endSec
    }

    const totalSec = cursorSec + unit.outroPadSec
    const totalFrames = Math.ceil(totalSec * FPS)
    const exactMusicDur = Number((totalFrames / FPS + 0.1).toFixed(2))
    const bgmOut = path.join(pubAudioDir, `bgm-${unit.id.toLowerCase()}.wav`)
    const fadeOutStart = Math.max(1, exactMusicDur - 2.2)

    execFileSync('ffmpeg', [
      '-y',
      '-ss',
      String(unit.musicOffsetSec),
      '-t',
      String(exactMusicDur),
      '-i',
      musicSrc,
      '-af',
      `afade=t=in:st=0:d=0.5,afade=t=out:st=${fadeOutStart}:d=2.2,loudnorm=I=-24:TP=-2.0:LRA=9`,
      '-ar',
      '44100',
      '-ac',
      '2',
      bgmOut,
      '-loglevel',
      'error',
    ])

    await writeFile(path.join(vttDir, `${unit.slug}.vtt`), vttLines.join('\n'), 'utf8')

    exported[unit.id] = {
      id: unit.id,
      slug: unit.slug,
      bgmFile: `audio/bgm-${unit.id.toLowerCase()}.wav`,
      totalFrames,
      totalSec: Number((totalFrames / FPS).toFixed(2)),
      turns: resolvedTurns,
    }
    console.log(`${unit.id}: ${totalFrames} frames (${(totalFrames / FPS).toFixed(1)}s), ${resolvedTurns.length} turns, VTT + BGM written.`)
  }

  const tsContent = `// Generated automatically by scripts/prepare-audio.mjs — do not edit by hand.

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

export const UNIT_TIMINGS: Record<'UT1' | 'UT2' | 'UT3', UnitTiming> = ${JSON.stringify(exported, null, 2)}
`
  await writeFile(path.join(videosDir, 'src', 'timings.ts'), tsContent, 'utf8')
  console.log('Wrote videos/src/timings.ts')
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
