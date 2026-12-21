import { copyFile, mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(scriptDir, '../..')
const srcDir = path.join(repoRoot, 'assets', 'diagrams')
const outDir = path.join(repoRoot, 'videos', 'public', 'diagrams')

async function main() {
  await mkdir(outDir, { recursive: true })
  const entries = await readdir(srcDir)
  const svgs = entries.filter((name) => name.endsWith('.svg')).sort()
  for (const name of svgs) {
    await copyFile(path.join(srcDir, name), path.join(outDir, name))
  }
  console.log(`Synced ${svgs.length} SVG diagrams to videos/public/diagrams/.`)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
