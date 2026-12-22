import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const bgPath = path.join(root, 'public/sprites/cellar-bg.png')
const outPath = path.join(root, 'public/sprites/cellar-door-open.png')

const bg = PNG.sync.read(fs.readFileSync(bgPath))
if (bg.width !== 640 || bg.height !== 360) {
  throw new Error(`cellar-bg.png debe medir 640x360 (mide ${bg.width}x${bg.height})`)
}

// Zona del sprite que se superpone a cellar-bg.png en coordenadas nativas 640x360.
// En el video se escala x3: left 54, top 294, 270x690.
const CROP = { x: 18, y: 98, w: 90, h: 230 }

// Hoja de sprites: frame 0 es la puerta cerrada tal cual está pintada en el fondo;
// los frames 1..16 abren la hoja en pasos enteros de píxel.
const FRAME_COUNT = 17

// Vano interior de la puerta pintada en cellar-bg.png (coordenadas nativas).
// La hoja azul queda dentro de este trapecio; el marco oscuro del fondo se conserva.
const APERTURE = {
  x0: 27,
  x1: 103,
  topL: 112,
  topR: 125,
  botL: 318,
  botR: 287,
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const lerp = (a, b, t) => a + (b - a) * t
const clampByte = (value) => Math.max(0, Math.min(255, Math.round(value)))
const hexToRgb = (hex) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
]

const readBg = (x, y) => {
  const i = (y * bg.width + x) * 4
  return [bg.data[i], bg.data[i + 1], bg.data[i + 2]]
}

const mixRgb = (rgb, target, amount) => [
  clampByte(lerp(rgb[0], target[0], amount)),
  clampByte(lerp(rgb[1], target[1], amount)),
  clampByte(lerp(rgb[2], target[2], amount)),
]

const EDGE_DARK = hexToRgb('#2c3a44')
const EDGE_LIGHT = hexToRgb('#5c7688')
const OUTLINE = hexToRgb('#27343d')

// Pasillo iluminado detrás de la puerta, en bandas planas de pixel art.
function corridorColor(u, v) {
  const center = Math.abs(u - 0.5) * 2
  let hex

  // Puerta luminosa al fondo del pasillo.
  if (u > 0.33 && u < 0.67 && v > 0.19 && v < 0.68) {
    const inner = u > 0.37 && u < 0.63 && v > 0.23 && v < 0.64
    if (!inner) return hexToRgb('#56738b')
    return hexToRgb(v < 0.42 ? '#fbf7ee' : '#e7f3fb')
  }

  if (v < 0.06) hex = '#fffdf4'
  else if (v < 0.14) hex = '#f2f8fc'
  else if (v < 0.68) {
    // Paredes laterales del pasillo con un zócalo bajo.
    if (v > 0.58) hex = center < 0.5 ? '#8ea6b8' : '#7892a6'
    else if (center < 0.34) hex = '#e2eff8'
    else if (center < 0.66) hex = '#c8e0ef'
    else hex = '#aac8dc'
  } else {
    // Suelo en perspectiva: las juntas convergen hacia la puerta del fondo.
    const floorT = (v - 0.68) / 0.32
    const band = Math.floor(floorT * 6) % 2
    hex = band === 0 ? '#c6ae89' : '#bca27d'
    if (center < 0.3) hex = band === 0 ? '#d8c19b' : '#ceb68f'
    const seams = [0.38, 0.44, 0.5, 0.56, 0.62]
    for (const seam of seams) {
      const lineU = 0.5 + (seam - 0.5) * (1 + floorT * 2.4)
      if (Math.abs(u - lineU) < 0.014) {
        hex = '#7b6650'
        break
      }
    }
  }

  const rgb = hexToRgb(hex)
  if (u < 0.07 || u > 0.93) {
    return [clampByte(rgb[0] * 0.8), clampByte(rgb[1] * 0.8), clampByte(rgb[2] * 0.84)]
  }
  return rgb
}

const frames = []

for (let step = 0; step < FRAME_COUNT; step++) {
  const t = step / (FRAME_COUNT - 1)
  const angle = (t * 82 * Math.PI) / 180
  const fullW = APERTURE.x1 - APERTURE.x0
  const leafW = step === 0 ? fullW : Math.max(10, Math.round(fullW * Math.cos(angle)))
  const freeTop = lerp(APERTURE.topR, APERTURE.topR - 16, t)
  const freeBot = lerp(APERTURE.botR, APERTURE.botR + 35, t)

  const frame = new PNG({ width: CROP.w, height: CROP.h })

  for (let cy = 0; cy < CROP.h; cy++) {
    for (let cx = 0; cx < CROP.w; cx++) {
      const gx = CROP.x + cx
      const gy = CROP.y + cy
      let rgb = readBg(gx, gy)

      if (step > 0) {
        const u = (gx + 0.5 - APERTURE.x0) / (APERTURE.x1 - APERTURE.x0)

        if (gx >= APERTURE.x0 && gx < APERTURE.x1) {
          const apTop = lerp(APERTURE.topL, APERTURE.topR, u)
          const apBot = lerp(APERTURE.botL, APERTURE.botR, u)
          if (gy + 0.5 >= apTop && gy + 0.5 <= apBot) {
            rgb = corridorColor(u, (gy + 0.5 - apTop) / (apBot - apTop))
          }
        }

        if (gx >= APERTURE.x0 && gx < APERTURE.x0 + leafW) {
          const lu = (gx + 0.5 - APERTURE.x0) / leafW
          const lt = lerp(APERTURE.topL, freeTop, lu)
          const lb = lerp(APERTURE.botL, freeBot, lu)

          if (gy + 0.5 >= lt && gy + 0.5 <= lb) {
            const lv = (gy + 0.5 - lt) / (lb - lt)
            const sTop = lerp(APERTURE.topL, APERTURE.topR, lu)
            const sBot = lerp(APERTURE.botL, APERTURE.botR, lu)
            const sx = clamp(Math.floor(lerp(APERTURE.x0, APERTURE.x1, lu)), APERTURE.x0, APERTURE.x1 - 1)
            const sy = clamp(Math.round(lerp(sTop, sBot, lv)), 0, bg.height - 1)
            const srgb = readBg(sx, sy)
            const shade = 1 - 0.16 * t
            rgb = [
              clampByte(srgb[0] * shade),
              clampByte(srgb[1] * shade),
              clampByte(srgb[2] * shade),
            ]

            const colFromRight = APERTURE.x0 + leafW - 1 - gx
            if (colFromRight === 0) rgb = mixRgb(rgb, EDGE_DARK, 0.72)
            else if (colFromRight === 1 && leafW > 9) rgb = mixRgb(rgb, EDGE_LIGHT, 0.34)

            if (gy + 0.5 - lt < 1 || lb - (gy + 0.5) < 1) {
              rgb = mixRgb(rgb, OUTLINE, 0.55)
            }
          }
        }
      }

      const di = (cy * CROP.w + cx) * 4
      frame.data[di] = rgb[0]
      frame.data[di + 1] = rgb[1]
      frame.data[di + 2] = rgb[2]
      frame.data[di + 3] = 255
    }
  }

  frames.push(frame)
}

const sheet = new PNG({ width: CROP.w * FRAME_COUNT, height: CROP.h })
for (let step = 0; step < FRAME_COUNT; step++) {
  PNG.bitblt(frames[step], sheet, 0, 0, CROP.w, CROP.h, step * CROP.w, 0)
}

fs.writeFileSync(outPath, PNG.sync.write(sheet))
console.log(`OK ${path.relative(root, outPath)} (${sheet.width}x${sheet.height}, ${FRAME_COUNT} frames)`)
