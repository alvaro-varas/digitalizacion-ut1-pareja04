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
// los frames 1..32 abren la hoja en pasos suaves de píxel.
const FRAME_COUNT = 33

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

const EDGE_DARK = hexToRgb('#1e2932')
const EDGE_MID = hexToRgb('#4a6475')
const EDGE_LIGHT = hexToRgb('#7ca0b6')
const OUTLINE = hexToRgb('#27343d')
const JAMB_PLATE = hexToRgb('#6c7f8c')
const JAMB_SLOT = hexToRgb('#212a31')

// Antecámara/cámara frigorífica artesanal detrás de la puerta con profundidad y detalle pixel art.
function corridorColor(u, v, leafRatio = 0) {
  const center = Math.abs(u - 0.5) * 2
  let rgb

  // Techo abovedado oscuro frío con foco central luminoso
  if (v < 0.16) {
    const lampDist = Math.abs(u - 0.5)
    if (v > 0.05 && v < 0.13 && lampDist < 0.11) {
      rgb = hexToRgb(lampDist < 0.06 ? '#eef9ff' : '#b6dcf2')
    } else if (v < 0.06) {
      rgb = hexToRgb('#243544')
    } else {
      rgb = hexToRgb(center < 0.48 ? '#375166' : '#293d4e')
    }
  } else if (v < 0.68) {
    // Puerta metálica luminosa / ventana al fondo del pasillo frío
    if (u > 0.31 && u < 0.69 && v > 0.20 && v < 0.67) {
      const inner = u > 0.36 && u < 0.64 && v > 0.24 && v < 0.64
      if (!inner) {
        rgb = hexToRgb('#465e73')
      } else if (u > 0.42 && u < 0.58 && v > 0.28 && v < 0.44) {
        rgb = hexToRgb(v < 0.36 ? '#f4fbff' : '#d6eefc')
      } else {
        rgb = hexToRgb(v < 0.56 ? '#9ec2d8' : '#7ea5bf')
      }
    } else {
      // Paredes laterales con gradiente de profundidad y silueta sutil de estanterías de curación
      const shelfRow = Math.abs(((v - 0.24) * 10) % 1 - 0.5) < 0.12
      const inShelfZone = (u > 0.14 && u < 0.29 || u > 0.71 && u < 0.86) && v > 0.24 && v < 0.62
      if (v > 0.58) {
        rgb = hexToRgb(center < 0.5 ? '#557084' : '#3f5668')
      } else if (inShelfZone && shelfRow) {
        rgb = hexToRgb('#4b6070')
      } else if (inShelfZone && Math.floor(v * 14) % 2 === 0 && ((u > 0.17 && u < 0.26) || (u > 0.74 && u < 0.83))) {
        // Silueta sutil de quesos madurando en las estanterías del fondo
        rgb = hexToRgb('#8a7a5c')
      } else if (center < 0.42) {
        rgb = hexToRgb('#aacce2')
      } else if (center < 0.72) {
        rgb = hexToRgb('#7fa6bf')
      } else {
        rgb = hexToRgb('#517188')
      }
    }
  } else {
    // Suelo frío de baldosa/piedra en perspectiva
    const floorT = (v - 0.68) / 0.32
    const band = Math.floor(floorT * 7) % 2
    let hex = band === 0 ? '#9ab0be' : '#859cab'
    if (center < 0.36) hex = band === 0 ? '#b7cddb' : '#a3bac9'
    const seams = [0.34, 0.42, 0.5, 0.58, 0.66]
    for (const seam of seams) {
      const lineU = 0.5 + (seam - 0.5) * (1 + floorT * 2.5)
      if (Math.abs(u - lineU) < 0.014) {
        hex = '#526675'
        break
      }
    }
    rgb = hexToRgb(hex)
  }

  // Sombreado de oclusión junto a las jambas y sombra proyectada por la propia hoja al abrir
  if (u < 0.07 || u > 0.93) {
    rgb = [clampByte(rgb[0] * 0.72), clampByte(rgb[1] * 0.74), clampByte(rgb[2] * 0.8)]
  }
  if (leafRatio > 0 && u >= leafRatio && u < leafRatio + 0.14) {
    const shadowFade = 1 - (u - leafRatio) / 0.14
    const darken = 1 - 0.28 * shadowFade
    rgb = [clampByte(rgb[0] * darken), clampByte(rgb[1] * darken), clampByte(rgb[2] * darken)]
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
        const leafRatio = leafW / fullW

        if (gx >= APERTURE.x0 && gx < APERTURE.x1) {
          const apTop = lerp(APERTURE.topL, APERTURE.topR, u)
          const apBot = lerp(APERTURE.botL, APERTURE.botR, u)
          if (gy + 0.5 >= apTop && gy + 0.5 <= apBot) {
            const v = (gy + 0.5 - apTop) / (apBot - apTop)
            rgb = corridorColor(u, v, leafRatio)
            // Placa de cerradura metálica en la jamba derecha cuando queda al descubierto
            if (gx >= APERTURE.x1 - 2 && v > 0.43 && v < 0.55) {
              rgb = v > 0.47 && v < 0.51 ? JAMB_SLOT : JAMB_PLATE
            }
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
            const shade = 1 - 0.14 * t
            rgb = [
              clampByte(srgb[0] * shade),
              clampByte(srgb[1] * shade),
              clampByte(srgb[2] * shade),
            ]

            // Canto metálico de 3 px con bisel, luz interior y remaches sutiles
            const colFromRight = APERTURE.x0 + leafW - 1 - gx
            if (colFromRight === 0) {
              rgb = mixRgb(rgb, EDGE_DARK, 0.85)
            } else if (colFromRight === 1 && leafW > 8) {
              const isRivet = Math.abs(lv - 0.22) < 0.025 || Math.abs(lv - 0.5) < 0.025 || Math.abs(lv - 0.78) < 0.025
              rgb = mixRgb(rgb, isRivet ? EDGE_LIGHT : EDGE_MID, isRivet ? 0.65 : 0.52)
            } else if (colFromRight === 2 && leafW > 12) {
              rgb = mixRgb(rgb, EDGE_LIGHT, 0.32)
            }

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
