import { execSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tmpDir = resolve(root, '.local/posters')
const outDir = resolve(root, '../web/public/videos')

mkdirSync(tmpDir, { recursive: true })
mkdirSync(outDir, { recursive: true })

const posters = [
  { composition: 'PosterUT1', id: 'ut1-it-ot' },
  { composition: 'PosterUT2', id: 'ut2-thd-microbit' },
  { composition: 'PosterUT3', id: 'ut3-cloud-dashboard' },
]

for (const { composition, id } of posters) {
  const png = resolve(tmpDir, `${id}.png`)
  const webp = resolve(outDir, `${id}-poster.webp`)
  execSync(
    `npx remotion still src/index.ts ${composition} "${png}" --image-format=png --overwrite`,
    { cwd: root, stdio: 'inherit' },
  )
  execSync(
    `ffmpeg -y -loglevel error -i "${png}" -c:v libwebp -quality 88 -compression_level 6 "${webp}"`,
    { cwd: root, stdio: 'inherit' },
  )
  console.log(`Poster ${id} -> ${webp}`)
}
