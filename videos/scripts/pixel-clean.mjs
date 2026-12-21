import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const videosDir = path.resolve(scriptDir, '..')
const rawDir = path.join(videosDir, '.local', 'raw-art')
const outDir = path.join(videosDir, 'public', 'sprites')

function readPng(buf) {
  return PNG.sync.read(buf)
}

function writePng(png, outPath) {
  return mkdir(path.dirname(outPath), { recursive: true }).then(() =>
    writeFile(outPath, PNG.sync.write(png)),
  )
}

/**
 * Area-averaged box downsample from arbitrary resolution into crisp pixel-art target dimensions.
 */
function downsampleArea(src, dstW, dstH) {
  const dst = new PNG({ width: dstW, height: dstH })
  const scaleX = src.width / dstW
  const scaleY = src.height / dstH

  for (let y = 0; y < dstH; y += 1) {
    const sy0 = Math.floor(y * scaleY)
    const sy1 = Math.min(src.height, Math.max(sy0 + 1, Math.ceil((y + 1) * scaleY)))
    for (let x = 0; x < dstW; x += 1) {
      const sx0 = Math.floor(x * scaleX)
      const sx1 = Math.min(src.width, Math.max(sx0 + 1, Math.ceil((x + 1) * scaleX)))
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      let count = 0
      for (let sy = sy0; sy < sy1; sy += 1) {
        for (let sx = sx0; sx < sx1; sx += 1) {
          const i = (sy * src.width + sx) * 4
          const alpha = src.data[i + 3] / 255
          r += src.data[i] * alpha
          g += src.data[i + 1] * alpha
          b += src.data[i + 2] * alpha
          a += src.data[i + 3]
          count += 1
        }
      }
      const di = (y * dstW + x) * 4
      const avgA = a / Math.max(1, count)
      if (avgA < 8) {
        dst.data[di] = 0
        dst.data[di + 1] = 0
        dst.data[di + 2] = 0
        dst.data[di + 3] = 0
      } else {
        const weight = a / 255
        dst.data[di] = Math.round(r / Math.max(0.001, weight))
        dst.data[di + 1] = Math.round(g / Math.max(0.001, weight))
        dst.data[di + 2] = Math.round(b / Math.max(0.001, weight))
        dst.data[di + 3] = Math.round(avgA)
      }
    }
  }
  return dst
}

/**
 * Light posterization/snap (step=8) so backgrounds feel cohesively pixel-art without muddying detail.
 */
function snapPalette(png, step = 10) {
  for (let i = 0; i < png.data.length; i += 4) {
    if (png.data[i + 3] === 0) continue
    png.data[i] = Math.min(255, Math.round(png.data[i] / step) * step)
    png.data[i + 1] = Math.min(255, Math.round(png.data[i + 1] / step) * step)
    png.data[i + 2] = Math.min(255, Math.round(png.data[i + 2] / step) * step)
  }
  return png
}

function isChromaGreen(r, g, b, a) {
  if (a < 32) return true
  const maxRB = Math.max(r, b)
  return g > 95 && g - maxRB > 32
}

/**
 * Removes bright green #00FF00 background via border BFS flood-fill, then cleans spill halos & stray pixels.
 */
function removeGreenScreen(png) {
  const { width, height, data } = png
  const visited = new Uint8Array(width * height)
  const queue = []

  const pushIfGreen = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return
    const p = y * width + x
    if (visited[p]) return
    const i = p * 4
    if (isChromaGreen(data[i], data[i + 1], data[i + 2], data[i + 3])) {
      visited[p] = 1
      queue.push(p)
    }
  }

  for (let x = 0; x < width; x += 1) {
    pushIfGreen(x, 0)
    pushIfGreen(x, height - 1)
  }
  for (let y = 0; y < height; y += 1) {
    pushIfGreen(0, y)
    pushIfGreen(width - 1, y)
  }

  let head = 0
  while (head < queue.length) {
    const p = queue[head]
    head += 1
    const x = p % width
    const y = (p - x) / width
    const i = p * 4
    data[i] = 0
    data[i + 1] = 0
    data[i + 2] = 0
    data[i + 3] = 0
    pushIfGreen(x - 1, y)
    pushIfGreen(x + 1, y)
    pushIfGreen(x, y - 1)
    pushIfGreen(x, y + 1)
  }

  // Also strip enclosed green gaps (e.g. between tail and body or hat and ear)
  for (let p = 0; p < width * height; p += 1) {
    const i = p * 4
    if (data[i + 3] === 0) continue
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    if (g > 150 && g - Math.max(r, b) > 75) {
      data[i] = 0
      data[i + 1] = 0
      data[i + 2] = 0
      data[i + 3] = 0
    }
  }

  // Dehalo: suppress green spill on opaque pixels touching transparent neighbors
  const spills = []
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4
      if (data[i + 3] === 0) continue
      const touchesEmpty =
        x === 0 ||
        y === 0 ||
        x === width - 1 ||
        y === height - 1 ||
        data[(y * width + x - 1) * 4 + 3] === 0 ||
        data[(y * width + x + 1) * 4 + 3] === 0 ||
        data[((y - 1) * width + x) * 4 + 3] === 0 ||
        data[((y + 1) * width + x) * 4 + 3] === 0
      if (!touchesEmpty) continue
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      if (g > Math.max(r, b) + 12) {
        spills.push(i)
      }
    }
  }
  for (const i of spills) {
    const maxRB = Math.max(data[i], data[i + 2])
    if (data[i + 1] - maxRB > 48) {
      data[i] = 0
      data[i + 1] = 0
      data[i + 2] = 0
      data[i + 3] = 0
    } else {
      // Clamp green down to dark cocoa edge tone
      data[i] = Math.round(data[i] * 0.45 + 36 * 0.55)
      data[i + 1] = Math.round(Math.min(data[i + 1], maxRB) * 0.4 + 26 * 0.6)
      data[i + 2] = Math.round(data[i + 2] * 0.45 + 18 * 0.55)
    }
  }

  // Harden alpha to strict 0 or 255 for crisp pixel-art edges
  for (let i = 0; i < data.length; i += 4) {
    data[i + 3] = data[i + 3] >= 120 ? 255 : 0
  }

  // Despeckle isolated single pixels
  const drop = []
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = (y * width + x) * 4
      if (data[i + 3] === 0) continue
      const n =
        (data[(y * width + x - 1) * 4 + 3] > 0 ? 1 : 0) +
        (data[(y * width + x + 1) * 4 + 3] > 0 ? 1 : 0) +
        (data[((y - 1) * width + x) * 4 + 3] > 0 ? 1 : 0) +
        (data[((y + 1) * width + x) * 4 + 3] > 0 ? 1 : 0)
      if (n === 0) drop.push(i)
    }
  }
  for (const i of drop) {
    data[i] = 0
    data[i + 1] = 0
    data[i + 2] = 0
    data[i + 3] = 0
  }

  return png
}

/**
 * Trims empty margin around a sprite and fits it cleanly into a padded square target aligned at bottom center.
 */
function trimAndPadBottom(png, targetSize, pad = 4) {
  let minX = png.width
  let minY = png.height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < png.height; y += 1) {
    for (let x = 0; x < png.width; x += 1) {
      if (png.data[(y * png.width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < minX || maxY < minY) return new PNG({ width: targetSize, height: targetSize })

  const cw = maxX - minX + 1
  const ch = maxY - minY + 1
  const cropped = new PNG({ width: cw, height: ch })
  for (let y = 0; y < ch; y += 1) {
    for (let x = 0; x < cw; x += 1) {
      const si = ((minY + y) * png.width + (minX + x)) * 4
      const di = (y * cw + x) * 4
      cropped.data[di] = png.data[si]
      cropped.data[di + 1] = png.data[si + 1]
      cropped.data[di + 2] = png.data[si + 2]
      cropped.data[di + 3] = png.data[si + 3]
    }
  }

  const maxDim = targetSize - pad * 2
  const scale = Math.min(maxDim / cw, maxDim / ch)
  const rw = Math.max(1, Math.round(cw * scale))
  const rh = Math.max(1, Math.round(ch * scale))
  const resized = downsampleArea(cropped, rw, rh)
  for (let i = 0; i < resized.data.length; i += 4) {
    resized.data[i + 3] = resized.data[i + 3] >= 120 ? 255 : 0
  }

  const out = new PNG({ width: targetSize, height: targetSize })
  const ox = Math.floor((targetSize - rw) / 2)
  const oy = targetSize - pad - rh
  for (let y = 0; y < rh; y += 1) {
    for (let x = 0; x < rw; x += 1) {
      const si = (y * rw + x) * 4
      const di = ((oy + y) * targetSize + (ox + x)) * 4
      out.data[di] = resized.data[si]
      out.data[di + 1] = resized.data[si + 1]
      out.data[di + 2] = resized.data[si + 2]
      out.data[di + 3] = resized.data[si + 3]
    }
  }
  return out
}

async function processBg(fileName, outName) {
  const srcPath = path.join(rawDir, fileName)
  const buf = await readFile(srcPath)
  const raw = readPng(buf)
  const down = downsampleArea(raw, 640, 360)
  snapPalette(down, 8)
  const outPath = path.join(outDir, outName)
  await writePng(down, outPath)
  console.log(`BG cleaned: ${outName} (${down.width}x${down.height}) from ${raw.width}x${raw.height}`)
}

async function processSprite(fileName, outName, targetSize = 112) {
  const srcPath = path.join(rawDir, fileName)
  const buf = await readFile(srcPath)
  const raw = readPng(buf)
  // Run chroma removal at native resolution first for crispest borders, then trim & downsample cleanly
  removeGreenScreen(raw)
  const cleaned = trimAndPadBottom(raw, targetSize, 4)
  snapPalette(cleaned, 6)
  const outPath = path.join(outDir, outName)
  await writePng(cleaned, outPath)
  console.log(`Sprite cleaned: ${outName} (${cleaned.width}x${cleaned.height}) from ${raw.width}x${raw.height}`)
}

async function main() {
  await mkdir(outDir, { recursive: true })
  await processBg('cellar-bg-raw.png', 'cellar-bg.png')
  await processSprite('cat-curious-raw.png', 'cat-curious.png', 104)
  await processSprite('mouse-professor-raw.png', 'mouse-professor.png', 116)
  await processSprite('mouse-hat-magic-raw.png', 'mouse-hat-magic.png', 116)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
