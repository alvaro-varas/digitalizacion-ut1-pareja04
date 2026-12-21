import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const outPath = path.resolve(scriptDir, '../public/audio/pilot-bgm.wav')

function getArg(name, fallback) {
  const idx = process.argv.indexOf(`--${name}`)
  if (idx !== -1 && process.argv[idx + 1]) return Number(process.argv[idx + 1])
  return fallback
}

const SAMPLE_RATE = 44100
const DURATION_SEC = getArg('duration', 19)
const ALERT_SEC = getArg('alert', 4.42)
const TOTAL_SAMPLES = Math.round(SAMPLE_RATE * DURATION_SEC)
const NUM_CHANNELS = 2

const left = new Float32Array(TOTAL_SAMPLES)
const right = new Float32Array(TOTAL_SAMPLES)

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function softTriangle(phase) {
  const frac = phase - Math.floor(phase)
  const tri = 4 * Math.abs(frac - 0.5) - 1
  return tri * 0.7 + Math.sin(phase * 2 * Math.PI) * 0.3
}

/**
 * Adds a warm, non-fatiguing Rhodes/marimba-like voice with smooth attack and decay.
 */
function addWarmVoice({ startSec, durationSec, freq, gain, pan = 0, harmonic = 0.14, attack = 0.035, release = 0.25 }) {
  const start = Math.floor(startSec * SAMPLE_RATE)
  const count = Math.floor(durationSec * SAMPLE_RATE)
  const leftGain = gain * Math.cos(((pan + 1) * Math.PI) / 4)
  const rightGain = gain * Math.sin(((pan + 1) * Math.PI) / 4)
  let phase = 0

  for (let i = 0; i < count; i += 1) {
    const idx = start + i
    if (idx < 0 || idx >= TOTAL_SAMPLES) continue
    const t = i / SAMPLE_RATE
    phase += freq / SAMPLE_RATE
    const fundamental = Math.sin(phase * 2 * Math.PI)
    const overtone = Math.sin(phase * 4 * Math.PI) * harmonic * Math.exp(-t * 4.5)
    const body = fundamental + overtone

    const envAttack = attack > 0 ? Math.min(1, t / attack) : 1
    const envDecay = Math.exp(-t * 1.4)
    const envRelease = release > 0 ? Math.min(1, (durationSec - t) / release) : 1
    const env = Math.max(0, Math.min(envAttack, envRelease)) * (0.45 + 0.55 * envDecay)

    left[idx] += body * env * leftGain
    right[idx] += body * env * rightGain
  }
}

function addSoftBass({ startSec, durationSec, freq, gain }) {
  const start = Math.floor(startSec * SAMPLE_RATE)
  const count = Math.floor(durationSec * SAMPLE_RATE)
  let phase = 0
  for (let i = 0; i < count; i += 1) {
    const idx = start + i
    if (idx < 0 || idx >= TOTAL_SAMPLES) continue
    const t = i / SAMPLE_RATE
    phase += freq / SAMPLE_RATE
    const sample = softTriangle(phase)
    const envAttack = Math.min(1, t / 0.04)
    const envRelease = Math.min(1, (durationSec - t) / 0.18)
    const env = Math.max(0, Math.min(envAttack, envRelease))
    left[idx] += sample * env * gain
    right[idx] += sample * env * gain
  }
}

function addGentleChime({ startSec, durationSec, freq, gain, pan = 0 }) {
  const start = Math.floor(startSec * SAMPLE_RATE)
  const count = Math.floor(durationSec * SAMPLE_RATE)
  const leftGain = gain * Math.cos(((pan + 1) * Math.PI) / 4)
  const rightGain = gain * Math.sin(((pan + 1) * Math.PI) / 4)
  let phase = 0
  for (let i = 0; i < count; i += 1) {
    const idx = start + i
    if (idx < 0 || idx >= TOTAL_SAMPLES) continue
    const t = i / SAMPLE_RATE
    phase += freq / SAMPLE_RATE
    const sample = Math.sin(phase * 2 * Math.PI) * 0.8 + Math.sin(phase * 6 * Math.PI) * 0.08 * Math.exp(-t * 14)
    const env = Math.min(1, t / 0.015) * Math.exp(-t * 5.2)
    left[idx] += sample * env * leftGain
    right[idx] += sample * env * rightGain
  }
}

/**
 * 2-pole gentle low-pass filter to keep the background bed warm and comfortable under speech.
 */
function applyLowPass(buffer, cutoffHz) {
  const dt = 1 / SAMPLE_RATE
  const rc = 1 / (2 * Math.PI * cutoffHz)
  const alpha = dt / (rc + dt)
  let prev1 = 0
  let prev2 = 0
  for (let i = 0; i < buffer.length; i += 1) {
    prev1 += alpha * (buffer[i] - prev1)
    prev2 += alpha * (prev1 - prev2)
    buffer[i] = prev2
  }
}

// Relaxed 92 BPM cozy workshop progression (Fmaj7 - Dm7 - Gm7 - C9)
const BEAT = 60 / 92
const BAR = BEAT * 4
const chords = [
  { bass: 41, notes: [57, 60, 64, 67] }, // Fmaj7
  { bass: 38, notes: [53, 57, 60, 64] }, // Dm7
  { bass: 43, notes: [55, 58, 62, 65] }, // Gm7
  { bass: 48, notes: [55, 58, 62, 64] }, // C9
]

const totalBars = Math.ceil(DURATION_SEC / BAR)
for (let bar = 0; bar < totalBars; bar += 1) {
  const chord = chords[bar % chords.length]
  const barStart = bar * BAR

  addSoftBass({
    startSec: barStart,
    durationSec: BAR * 0.92,
    freq: midiToFreq(chord.bass),
    gain: 0.14,
  })

  // Gentle spread pad chord once per bar
  chord.notes.forEach((midi, n) => {
    addWarmVoice({
      startSec: barStart + n * 0.04,
      durationSec: BAR * 0.96,
      freq: midiToFreq(midi),
      gain: 0.042,
      pan: -0.35 + n * 0.24,
      harmonic: 0.1,
      attack: 0.08,
      release: 0.55,
    })
  })

  // Soft sparse harp plucks (generous rests so it never crowds speech)
  const pluckPattern = [0, 2, 1, 3]
  pluckPattern.forEach((idx, step) => {
    if (step % 2 === 1 && bar % 2 === 1) return
    const t = barStart + step * BEAT + 0.02
    if (t >= DURATION_SEC - 0.6) return
    addWarmVoice({
      startSec: t,
      durationSec: BEAT * 1.45,
      freq: midiToFreq(chord.notes[idx] + 12),
      gain: 0.036,
      pan: step % 2 === 0 ? -0.22 : 0.22,
      harmonic: 0.16,
      attack: 0.02,
      release: 0.4,
    })
  })
}

// Filter background bed warmly before adding subtle chime cues
applyLowPass(left, 980)
applyLowPass(right, 980)

// One soft two-note notification chime right when temperature crosses > 12 °C
addGentleChime({ startSec: ALERT_SEC, durationSec: 0.45, freq: 523.25, gain: 0.16, pan: 0.12 })
addGentleChime({ startSec: ALERT_SEC + 0.14, durationSec: 0.55, freq: 659.25, gain: 0.14, pan: 0.18 })

// Soft fade-in/out and conservative loudness (~-26 LUFS bed so voice sits clearly on top)
const pcmData = Buffer.alloc(TOTAL_SAMPLES * NUM_CHANNELS * 2)
for (let i = 0; i < TOTAL_SAMPLES; i += 1) {
  const t = i / SAMPLE_RATE
  const fadeIn = Math.min(1, t / 0.35)
  const fadeOut = Math.min(1, (DURATION_SEC - t) / 1.1)
  const env = fadeIn * fadeOut
  const l = Math.round(clamp(left[i] * 0.72 * env, -1, 1) * 32767)
  const r = Math.round(clamp(right[i] * 0.72 * env, -1, 1) * 32767)
  const offset = i * 4
  pcmData.writeInt16LE(l, offset)
  pcmData.writeInt16LE(r, offset + 2)
}

const header = Buffer.alloc(44)
header.write('RIFF', 0)
header.writeUInt32LE(36 + pcmData.length, 4)
header.write('WAVE', 8)
header.write('fmt ', 12)
header.writeUInt32LE(16, 16)
header.writeUInt16LE(1, 20)
header.writeUInt16LE(NUM_CHANNELS, 22)
header.writeUInt32LE(SAMPLE_RATE, 24)
header.writeUInt32LE(SAMPLE_RATE * NUM_CHANNELS * 2, 28)
header.writeUInt16LE(NUM_CHANNELS * 2, 32)
header.writeUInt16LE(16, 34)
header.write('data', 36)
header.writeUInt32LE(pcmData.length, 40)

await mkdir(path.dirname(outPath), { recursive: true })
await writeFile(outPath, Buffer.concat([header, pcmData]))
console.log(`Audio suave generado: ${outPath} (${DURATION_SEC}s, ${header.length + pcmData.length} bytes)`)
