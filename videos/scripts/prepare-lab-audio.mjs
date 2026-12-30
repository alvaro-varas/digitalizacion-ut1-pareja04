import { execFileSync, spawnSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const videosDir = path.resolve(scriptDir, '..')
const rawLabDir = path.join(videosDir, '.local', 'lab', 'raw-audio')
const rawMusicPath = path.join(videosDir, '.local', 'raw-audio', 'music-full.mp3')
const outAudioDir = path.join(videosDir, 'public', 'audio', 'lab')
const outTsPath = path.join(videosDir, 'src', 'lab', 'ut1', 'timingsLab.ts')
const outVttPath = path.resolve(videosDir, '..', 'web', 'public', 'videos', 'ut1-it-ot.vtt')

const FPS = 30
const INTRO_PAD_SEC = 0.65
const OUTRO_PAD_SEC = 2.2

const TURNS = [
  {
    file: 'ut1-lab-01-jorgito',
    speaker: 'JORGITO',
    gapBefore: 0,
    subtitle:
      'Oye Paquito, si en esta quesería de Zamora todo huele tan bien, ¿qué problema hay con revisar la cámara a ojo de vez en cuando?',
  },
  {
    file: 'ut1-lab-02a-paquito',
    speaker: 'PAQUITO',
    gapBefore: 0.42,
    subtitle:
      '¡Ahí está el lío, Jorgito! En Quesería Artesanal Montes de Zamora, la supervisión manual dificulta detectar rápido condiciones desfavorables y pone en riesgo lotes enteros.',
  },
  {
    file: 'ut1-lab-02b-paquito',
    speaker: 'PAQUITO',
    gapBefore: 0.28,
    subtitle:
      'Por eso en la UT1 analizamos el entorno OT, la cámara física, y el entorno IT, que recibe y muestra los datos.',
  },
  {
    file: 'ut1-lab-03-jorgito',
    speaker: 'JORGITO',
    gapBefore: 0.38,
    subtitle: '¿Y qué números vigilamos ahí dentro?',
  },
  {
    file: 'ut1-lab-04-paquito',
    speaker: 'PAQUITO',
    gapBefore: 0.34,
    subtitle:
      'Tres umbrales iniciales: temperatura mayor de 12 °C, luz por encima de 50 por posibles aperturas de puerta y aceleración en Z de ±1500 mg por golpes o movimientos raros. Así protegemos cada lote artesanal. Tienes el análisis y el diagrama IT/OT en la web, apartado UT1.',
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

function splitCueChunks(text, maxLen = 96) {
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

function detectPauseMidpoints(wavPath, durSec) {
  const res = spawnSync(
    'ffmpeg',
    ['-i', wavPath, '-af', 'silencedetect=noise=-30dB:d=0.14', '-f', 'null', '-'],
    { encoding: 'utf8' },
  )
  const log = `${res.stdout || ''}\n${res.stderr || ''}`
  const starts = []
  const mids = []
  for (const line of log.split(/\r?\n/)) {
    const sMatch = line.match(/silence_start:\s*([0-9.]+)/)
    if (sMatch) starts.push(Number(sMatch[1]))
    const eMatch = line.match(/silence_end:\s*([0-9.]+)/)
    if (eMatch) {
      const end = Number(eMatch[1])
      const start = starts.pop() ?? end
      const mid = (start + end) / 2
      if (mid > 0.35 && mid < durSec - 0.35) {
        mids.push(Number(mid.toFixed(3)))
      }
    }
  }
  return mids
}

function pickNearestPause(pauses, targetSec, minSec, maxSec) {
  const candidates = pauses.filter((p) => p >= minSec && p <= maxSec)
  if (candidates.length === 0) return Number(targetSec.toFixed(3))
  candidates.sort((a, b) => Math.abs(a - targetSec) - Math.abs(b - targetSec))
  return candidates[0]
}

async function main() {
  await mkdir(outAudioDir, { recursive: true })
  await mkdir(path.dirname(outTsPath), { recursive: true })

  let cursorSec = INTRO_PAD_SEC
  const resolvedTurns = []
  const turnDurs = {}
  const turnPauses = {}

  for (const turn of TURNS) {
    const inMp3 = path.join(rawLabDir, `${turn.file}.mp3`)
    const outWav = path.join(outAudioDir, `${turn.file}.wav`)
    execFileSync('ffmpeg', [
      '-y',
      '-i',
      inMp3,
      '-af',
      'loudnorm=I=-16:TP=-1.5:LRA=11',
      '-ar',
      '44100',
      '-ac',
      '2',
      outWav,
      '-loglevel',
      'error',
    ])
    const durSec = probeDuration(outWav)
    turnDurs[turn.file] = durSec
    turnPauses[turn.file] = detectPauseMidpoints(outWav, durSec)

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
    cursorSec = endSec
  }

  const totalSec = cursorSec + OUTRO_PAD_SEC
  const totalFrames = Math.ceil(totalSec * FPS)
  const exactMusicDur = Number((totalFrames / FPS + 0.1).toFixed(2))
  const bgmOut = path.join(outAudioDir, 'bgm-ut1-lab.wav')
  const fadeOutStart = Math.max(1, exactMusicDur - 2.2)

  execFileSync('ffmpeg', [
    '-y',
    '-ss',
    '0',
    '-t',
    String(exactMusicDur),
    '-i',
    rawMusicPath,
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

  const t1 = resolvedTurns[0]
  const t2a = resolvedTurns[1]
  const t2b = resolvedTurns[2]
  const t3 = resolvedTurns[3]
  const t4 = resolvedTurns[4]

  const d2a = turnDurs[t2a.file]
  const d2b = turnDurs[t2b.file]
  const d4 = turnDurs[t4.file]

  const p2a = turnPauses[t2a.file]
  const p2b = turnPauses[t2b.file]
  const p4 = turnPauses[t4.file]

  const t2aSplitSec = pickNearestPause(p2a, d2a * 0.19, d2a * 0.1, d2a * 0.34)
  const t2bItSec = pickNearestPause(p2b, d2b * 0.57, d2b * 0.38, d2b * 0.78)
  const kpiTempSec = pickNearestPause(p4, d4 * 0.12, d4 * 0.05, d4 * 0.24)
  const kpiLuxSec = pickNearestPause(p4, d4 * 0.25, d4 * 0.18, d4 * 0.36)
  const kpiAccSec = pickNearestPause(p4, d4 * 0.42, d4 * 0.33, d4 * 0.52)
  const evolutionSec = pickNearestPause(p4, d4 * 0.65, d4 * 0.54, d4 * 0.74)
  const outroSec = pickNearestPause(p4, d4 * 0.78, d4 * 0.7, d4 * 0.89)

  const tempAlertFrame = t2a.startFrame + Math.round(d2a * 0.48 * FPS)
  const doorOtStartFrame = t2b.startFrame
  const hatPopFrame = t2b.startFrame + Math.round(t2bItSec * FPS)
  const boardOpenFrame = hatPopFrame + 22
  const thresholdsFrame = Math.max(boardOpenFrame + 40, t4.startFrame - 2)
  const kpiTempFrame = t4.startFrame + Math.round(kpiTempSec * FPS)
  const kpiLuxFrame = t4.startFrame + Math.round(kpiLuxSec * FPS)
  const kpiAccFrame = t4.startFrame + Math.round(kpiAccSec * FPS)
  const evolutionFrame = t4.startFrame + Math.round(evolutionSec * FPS)
  const outroFrame = t4.startFrame + Math.round(outroSec * FPS)

  const cues = [
    { speaker: t1.speaker, startFrame: 0, text: t1.subtitle },
    { speaker: t2a.speaker, startFrame: t2a.startFrame, text: '¡Ahí está el lío, Jorgito!' },
    {
      speaker: t2a.speaker,
      startFrame: t2a.startFrame + Math.round(t2aSplitSec * FPS),
      text: 'En Quesería Artesanal Montes de Zamora, la supervisión manual dificulta detectar rápido condiciones desfavorables y pone en riesgo lotes enteros.',
    },
    { speaker: t2b.speaker, startFrame: t2b.startFrame, text: t2b.subtitle },
    { speaker: t3.speaker, startFrame: t3.startFrame, text: t3.subtitle },
    {
      speaker: t4.speaker,
      startFrame: t4.startFrame,
      text: 'Tres umbrales iniciales: temperatura mayor de 12 °C, luz por encima de 50 por posibles aperturas de puerta y aceleración en Z de ±1500 mg por golpes o movimientos raros.',
    },
    {
      speaker: t4.speaker,
      startFrame: evolutionFrame,
      text: 'Así protegemos cada lote artesanal.',
    },
    {
      speaker: t4.speaker,
      startFrame: outroFrame,
      text: 'Tienes el análisis y el diagrama IT/OT en la web, apartado UT1.',
    },
  ]

  const payload = {
    id: 'UT1Lab',
    slug: 'ut1-it-ot',
    bgmFile: 'audio/lab/bgm-ut1-lab.wav',
    totalFrames,
    totalSec: Number((totalFrames / FPS).toFixed(2)),
    turns: resolvedTurns,
    markers: {
      tempAlertFrame,
      doorOtStartFrame,
      hatPopFrame,
      boardOpenFrame,
      thresholdsFrame,
      kpiFrames: [kpiTempFrame, kpiLuxFrame, kpiAccFrame],
      evolutionFrame,
      outroFrame,
    },
    cues,
  }

  const tsContent = `// Generated automatically by scripts/prepare-lab-audio.mjs — do not edit by hand.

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

export const UT1_LAB_TIMINGS: LabTimingConfig = ${JSON.stringify(payload, null, 2)}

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
`
  await writeFile(outTsPath, tsContent, 'utf8')

  // Emit UTF-8 WebVTT captions matching web/public/videos/ut1-it-ot.vtt
  const vttLines = ['WEBVTT', '']
  for (const turn of resolvedTurns) {
    const durSec = turnDurs[turn.file]
    const chunks = splitCueChunks(turn.subtitle, 96)
    const totalChars = chunks.reduce((acc, c) => acc + c.length, 0)
    let cueCursor = turn.startSec
    chunks.forEach((chunk, ci) => {
      const share = chunk.length / Math.max(1, totalChars)
      const cueEnd = ci === chunks.length - 1 ? turn.endSec : cueCursor + durSec * share
      vttLines.push(`${formatVttTime(cueCursor)} --> ${formatVttTime(cueEnd)}`)
      vttLines.push(`${turn.speaker === 'JORGITO' ? 'Jorgito' : 'Paquito'}: ${chunk}`)
      vttLines.push('')
      cueCursor = cueEnd
    })
  }
  await mkdir(path.dirname(outVttPath), { recursive: true })
  await writeFile(outVttPath, vttLines.join('\n'), 'utf8')

  console.log(`UT1Lab audio prepared: ${totalFrames} frames (${(totalFrames / FPS).toFixed(2)}s)`)
  console.log(`Wrote ${outVttPath}`)
  console.log('Markers:', JSON.stringify(payload.markers))
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
