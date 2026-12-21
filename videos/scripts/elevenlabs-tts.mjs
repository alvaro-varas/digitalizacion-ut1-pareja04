import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const videosDir = path.resolve(scriptDir, '..')
const credentialsPath = path.join(videosDir, '.local', 'credentials.json')

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (!token.startsWith('--')) continue
    const key = token.slice(2)
    const next = argv[i + 1]
    if (!next || next.startsWith('--')) {
      args[key] = true
    } else {
      args[key] = next
      i += 1
    }
  }
  return args
}

async function loadCredentials() {
  try {
    const raw = await readFile(credentialsPath, 'utf8')
    return JSON.parse(raw)
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(
        'Falta videos/.local/credentials.json. Copia credentials.example.json y rellena tu clave.',
      )
    }
    throw new Error(`No se pudo leer credentials.json: ${error.message}`)
  }
}

async function listSpanishVoices(apiKey) {
  const response = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': apiKey },
  })
  if (!response.ok) {
    throw new Error(`ElevenLabs respondió ${response.status} al listar voces.`)
  }
  const data = await response.json()
  const voices = Array.isArray(data.voices) ? data.voices : []

  const matching = voices.filter((voice) => {
    const labels = voice.labels || {}
    const langText = `${labels.language || ''} ${labels.accent || ''} ${voice.description || ''}`
    return /es|span|castil|latin|mex|arg/i.test(langText)
  })
  const rows = (matching.length > 0 ? matching : voices).slice(0, 30)

  console.log(`Voces encontradas (${rows.length}):`)
  for (const voice of rows) {
    const labels = voice.labels || {}
    const info = [labels.gender, labels.accent, labels.age, labels.use_case]
      .filter(Boolean)
      .join(', ')
    console.log(`- ${voice.name} | id=${voice.voice_id} | ${info || 'sin etiquetas'}`)
    if (voice.preview_url) console.log(`  preview: ${voice.preview_url}`)
  }
}

async function synthesizeSpeech(creds, role, text, outPath) {
  const voiceConfig = creds.voices?.[role]
  if (!voiceConfig?.voiceId) {
    throw new Error(`Falta voices.${role}.voiceId en videos/.local/credentials.json.`)
  }

  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceConfig.voiceId)}`
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'xi-api-key': creds.elevenlabsApiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: voiceConfig.modelId || 'eleven_multilingual_v2',
      voice_settings: {
        stability: voiceConfig.stability ?? 0.45,
        similarity_boost: voiceConfig.similarityBoost ?? 0.75,
      },
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`ElevenLabs respondió ${response.status}: ${body.slice(0, 240)}`)
  }

  const resolvedOut = path.resolve(videosDir, outPath)
  await mkdir(path.dirname(resolvedOut), { recursive: true })
  const audioBuffer = Buffer.from(await response.arrayBuffer())
  await writeFile(resolvedOut, audioBuffer)
  console.log(`Audio generado en ${path.relative(videosDir, resolvedOut)} (${audioBuffer.length} bytes).`)
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const creds = await loadCredentials()
  if (!creds.elevenlabsApiKey) {
    throw new Error('Falta elevenlabsApiKey en videos/.local/credentials.json.')
  }

  if (args.list) {
    await listSpanishVoices(creds.elevenlabsApiKey)
    return
  }

  if (!args.role || !args.text || !args.out) {
    console.log('Uso:')
    console.log('  node scripts/elevenlabs-tts.mjs --list')
    console.log('  node scripts/elevenlabs-tts.mjs --role mouse|cat --text "Texto" --out .local/voz.mp3')
    process.exitCode = 1
    return
  }

  if (args.role !== 'mouse' && args.role !== 'cat') {
    throw new Error('El parámetro --role debe ser "mouse" o "cat".')
  }

  await synthesizeSpeech(creds, args.role, String(args.text), String(args.out))
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
