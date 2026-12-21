import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const videosDir = path.resolve(scriptDir, '..')
const credentialsPath = path.join(videosDir, '.local', 'credentials.json')
const apiBase = 'https://api.pixellab.ai/v2'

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
        'Falta videos/.local/credentials.json. Copia credentials.example.json y rellena pixellabApiKey.',
      )
    }
    throw new Error(`No se pudo leer credentials.json: ${error.message}`)
  }
}

async function checkAccount(apiKey) {
  const response = await fetch(`${apiBase}/balance`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  })
  if (!response.ok) {
    throw new Error(`PixelLab respondió ${response.status} al comprobar el saldo.`)
  }
  const data = await response.json()
  console.log('Conexión con PixelLab correcta:', JSON.stringify(data))
}

async function generateSprite(apiKey, prompt, width, height, outPath) {
  const response = await fetch(`${apiBase}/create-image-pixflux`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      description: prompt,
      image_size: { width, height },
      no_background: true,
      outline: 'single color black outline',
      shading: 'basic shading',
      detail: 'medium detail',
    }),
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`PixelLab respondió ${response.status}: ${text.slice(0, 240)}`)
  }

  const data = await response.json()
  const base64 = data.image?.base64
  if (!base64) {
    throw new Error('La respuesta de PixelLab no incluyó image.base64.')
  }

  const resolvedOut = path.resolve(videosDir, outPath)
  await mkdir(path.dirname(resolvedOut), { recursive: true })
  const buffer = Buffer.from(base64, 'base64')
  await writeFile(resolvedOut, buffer)
  console.log(`Sprite guardado en ${path.relative(videosDir, resolvedOut)} (${buffer.length} bytes).`)
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const creds = await loadCredentials()
  if (!creds.pixellabApiKey) {
    throw new Error('Falta pixellabApiKey en videos/.local/credentials.json.')
  }

  if (args.check) {
    await checkAccount(creds.pixellabApiKey)
    return
  }

  if (!args.prompt || !args.out) {
    console.log('Uso:')
    console.log('  node scripts/pixellab-assets.mjs --check')
    console.log('  node scripts/pixellab-assets.mjs --prompt "descripcion" --size 48x48 --out src/assets/sprites/raton.png')
    process.exitCode = 1
    return
  }

  const sizeMatch = String(args.size || '48x48').match(/^(\d+)x(\d+)$/)
  if (!sizeMatch) {
    throw new Error('El tamaño debe tener formato ANCHOxALTO, por ejemplo 48x48.')
  }
  await generateSprite(
    creds.pixellabApiKey,
    String(args.prompt),
    Number(sizeMatch[1]),
    Number(sizeMatch[2]),
    String(args.out),
  )
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
