import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const spritesDir = path.join(root, 'public', 'sprites')
const previewDir = path.join(root, '.local', 'lab', 'sprites-preview')

fs.mkdirSync(previewDir, { recursive: true })

// -----------------------------------------------------------------------------
// PNG & smooth inverse-warp helpers (nearest-neighbor, strict binary alpha)
// -----------------------------------------------------------------------------
function readPng(name) {
  return PNG.sync.read(fs.readFileSync(path.join(spritesDir, name)))
}

function createPng(w, h) {
  return new PNG({ width: w, height: h })
}

function clonePng(src) {
  const out = createPng(src.width, src.height)
  src.data.copy(out.data)
  return out
}

function getPx(png, x, y) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return [0, 0, 0, 0]
  const i = (y * png.width + x) * 4
  return [png.data[i], png.data[i + 1], png.data[i + 2], png.data[i + 3]]
}

function setPx(png, x, y, rgba) {
  const xi = Math.round(x)
  const yi = Math.round(y)
  if (xi < 0 || yi < 0 || xi >= png.width || yi >= png.height) return
  if (rgba[3] < 128) return
  const i = (yi * png.width + xi) * 4
  png.data[i] = rgba[0]
  png.data[i + 1] = rgba[1]
  png.data[i + 2] = rgba[2]
  png.data[i + 3] = 255
}

function clearPx(png, x, y) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return
  const i = (y * png.width + x) * 4
  png.data[i] = 0
  png.data[i + 1] = 0
  png.data[i + 2] = 0
  png.data[i + 3] = 0
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function band(x, x0, x1, feather = 2.5) {
  return smoothstep(x0 - feather, x0 + feather, x) * smoothstep(x1 + feather, x1 - feather, x)
}

function invRotate(x, y, px, py, deg) {
  if (deg === 0) return [x, y]
  const rad = (deg * Math.PI) / 180
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  const rx = x - px
  const ry = y - py
  return [rx * c + ry * s + px, -rx * s + ry * c + py]
}

function transformPoint(px, py, pivotX, pivotY, angleDeg, dx = 0, dy = 0) {
  const rad = (angleDeg * Math.PI) / 180
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  const rx = px - pivotX
  const ry = py - pivotY
  return {
    x: Math.round(pivotX + dx + rx * c - ry * s),
    y: Math.round(pivotY + dy + rx * s + ry * c),
  }
}

/**
 * Inverse-warps a single uncut source sprite via a continuous field (x,y) -> (sx,sy).
 * Samples nearest-neighbor so pixels stay razor-sharp with zero seam tears or blur.
 */
function warpOverlay(dst, src, mapFn) {
  const w = dst.width
  const h = dst.height
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [sx, sy] = mapFn(x, y)
      const px = getPx(src, Math.round(sx), Math.round(sy))
      if (px[3] > 127) setPx(dst, x, y, px)
    }
  }
}

/**
 * Flood-fills a connected component of opaque pixels inside `allowFn`.
 */
function extractComponent(src, seedX, seedY, allowFn) {
  const w = src.width
  const h = src.height
  const seen = new Uint8Array(w * h)
  const comp = createPng(w, h)
  const queue = []

  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return
    const idx = y * w + x
    if (seen[idx]) return
    if (getPx(src, x, y)[3] === 0) return
    if (!allowFn(x, y)) return
    seen[idx] = 1
    queue.push([x, y])
  }

  tryPush(seedX, seedY)
  let head = 0
  while (head < queue.length) {
    const [x, y] = queue[head++]
    setPx(comp, x, y, getPx(src, x, y))
    tryPush(x - 1, y)
    tryPush(x + 1, y)
    tryPush(x, y - 1)
    tryPush(x, y + 1)
  }
  return { comp, seen }
}

function despeckle(png) {
  const drops = []
  for (let y = 1; y < png.height - 1; y++) {
    for (let x = 1; x < png.width - 1; x++) {
      if (getPx(png, x, y)[3] === 0) continue
      const n =
        (getPx(png, x - 1, y)[3] > 0 ? 1 : 0) +
        (getPx(png, x + 1, y)[3] > 0 ? 1 : 0) +
        (getPx(png, x, y - 1)[3] > 0 ? 1 : 0) +
        (getPx(png, x, y + 1)[3] > 0 ? 1 : 0)
      if (n === 0) drops.push([x, y])
    }
  }
  for (const [x, y] of drops) clearPx(png, x, y)
}

function finalizeFrame(png) {
  for (let i = 0; i < png.data.length; i += 4) {
    if (png.data[i + 3] >= 128) {
      png.data[i + 3] = 255
    } else {
      png.data[i] = 0
      png.data[i + 1] = 0
      png.data[i + 2] = 0
      png.data[i + 3] = 0
    }
  }
  despeckle(png)
  return png
}

function saveSheet(name, frames) {
  const fw = frames[0].width
  const fh = frames[0].height
  const sheet = createPng(fw * frames.length, fh)
  for (let i = 0; i < frames.length; i++) {
    PNG.bitblt(frames[i], sheet, 0, 0, fw, fh, i * fw, 0)
  }
  fs.writeFileSync(path.join(spritesDir, name), PNG.sync.write(sheet))
  console.log(`Saved ${name} (${sheet.width}x${sheet.height}, ${frames.length} frames)`)
}

function drawSparkle(png, cx, cy, r, color = [255, 232, 122, 255], core = [255, 249, 210, 255]) {
  setPx(png, cx, cy, core)
  for (let d = 1; d <= r; d++) {
    const c = d === 1 ? core : color
    setPx(png, cx - d, cy, c)
    setPx(png, cx + d, cy, c)
    setPx(png, cx, cy - d, c)
    setPx(png, cx, cy + d, c)
  }
}

function renderContactSheet(rows, cellW, cellH, outName, scale = 2) {
  const maxCols = Math.max(...rows.map((r) => r.frames.length))
  const pad = 4
  const sw = (cellW * scale + pad) * maxCols + pad
  const sh = (cellH * scale + pad) * rows.length + pad
  const canvas = createPng(sw, sh)

  for (let i = 0; i < canvas.data.length; i += 4) {
    canvas.data[i] = 20
    canvas.data[i + 1] = 14
    canvas.data[i + 2] = 11
    canvas.data[i + 3] = 255
  }

  rows.forEach((row, rIdx) => {
    const by = pad + rIdx * (cellH * scale + pad)
    row.frames.forEach((fr, cIdx) => {
      const bx = pad + cIdx * (cellW * scale + pad)
      for (let y = 0; y < cellH * scale; y++) {
        for (let x = 0; x < cellW * scale; x++) {
          const even = (Math.floor(x / 8) + Math.floor(y / 8)) % 2 === 0
          setPx(canvas, bx + x, by + y, even ? [34, 26, 20, 255] : [44, 34, 27, 255])
        }
      }
      for (let x = 0; x < cellW * scale; x++) {
        setPx(canvas, bx + x, by, [92, 74, 58, 255])
        setPx(canvas, bx + x, by + cellH * scale - 1, [92, 74, 58, 255])
      }
      for (let y = 0; y < cellH * scale; y++) {
        setPx(canvas, bx, by + y, [92, 74, 58, 255])
        setPx(canvas, bx + cellW * scale - 1, by + y, [92, 74, 58, 255])
      }
      for (let y = 0; y < cellH; y++) {
        for (let x = 0; x < cellW; x++) {
          const px = getPx(fr, x, y)
          if (px[3] > 0) {
            for (let sy = 0; sy < scale; sy++) {
              for (let sx = 0; sx < scale; sx++) {
                setPx(canvas, bx + x * scale + sx, by + y * scale + sy, px)
              }
            }
          }
        }
      }
    })
  })

  fs.writeFileSync(path.join(previewDir, outName), PNG.sync.write(canvas))
  console.log(`Preview saved: .local/lab/sprites-preview/${outName} (${sw}x${sh})`)
}

// -----------------------------------------------------------------------------
// JORGITO (104x104, facing RIGHT) — single uncut sprite + continuous warp
// -----------------------------------------------------------------------------
const catSrc = readPng('cat-curious.png')
const CAT_OUTLINE = [36, 26, 18, 255]
const CAT_LID_SOFT = [110, 71, 43, 255]
const CAT_MOUTH_DARK = [74, 38, 30, 255]
const CAT_TONGUE = [216, 122, 114, 255]
const CAT_TONGUE_DARK = [201, 110, 102, 255]

function paintCatFace(base, eyeMode, mouthMode) {
  const out = clonePng(base)

  if (eyeMode === 'blink' || eyeMode === 'happy') {
    for (let y = 28; y <= 36; y++) {
      for (let x = 68; x <= 96; x++) {
        const inL = Math.hypot((x - 73.5) / 3.8, (y - 32.2) / 3.2) <= 1
        const inR = Math.hypot((x - 90.8) / 3.4, (y - 32.2) / 3.2) <= 1
        if (inL || inR) {
          const fur = getPx(base, x, y - 6)
          if (fur[3] > 0) setPx(out, x, y, fur)
        }
      }
    }
    if (eyeMode === 'blink') {
      for (const [x, y, c] of [
        [70, 33, CAT_LID_SOFT], [71, 33, CAT_OUTLINE], [72, 33, CAT_OUTLINE],
        [73, 33, CAT_OUTLINE], [74, 33, CAT_OUTLINE], [75, 33, CAT_OUTLINE], [76, 33, CAT_LID_SOFT],
        [88, 33, CAT_LID_SOFT], [89, 33, CAT_OUTLINE], [90, 33, CAT_OUTLINE],
        [91, 33, CAT_OUTLINE], [92, 33, CAT_OUTLINE], [93, 33, CAT_OUTLINE], [94, 33, CAT_LID_SOFT],
      ]) {
        setPx(out, x, y, c)
      }
    } else {
      for (const [x, y] of [
        [71, 33], [72, 32], [73, 31], [74, 31], [75, 32], [76, 33],
        [88, 33], [89, 32], [90, 31], [91, 31], [92, 32], [93, 33],
      ]) {
        setPx(out, x, y, CAT_OUTLINE)
      }
    }
  } else if (eyeMode === 'surprise') {
    for (let x = 70; x <= 75; x++) setPx(out, x, 26, CAT_OUTLINE)
    for (let x = 88; x <= 93; x++) setPx(out, x, 26, CAT_OUTLINE)
    setPx(out, 72, 30, [255, 252, 244, 255])
    setPx(out, 73, 30, [255, 252, 244, 255])
    setPx(out, 90, 30, [255, 252, 244, 255])
    setPx(out, 91, 30, [255, 252, 244, 255])
  }

  // Organic rounded mouth clusters (no white corner/fang pixels)
  if (mouthMode === 1) {
    for (let x = 84; x <= 86; x++) setPx(out, x, 41, CAT_MOUTH_DARK)
    setPx(out, 84, 42, CAT_MOUTH_DARK)
    setPx(out, 85, 42, CAT_TONGUE_DARK)
    setPx(out, 86, 42, CAT_MOUTH_DARK)
  } else if (mouthMode === 2) {
    for (let x = 84; x <= 86; x++) setPx(out, x, 41, CAT_MOUTH_DARK)
    for (let x = 83; x <= 87; x++) setPx(out, x, 42, CAT_MOUTH_DARK)
    for (let x = 84; x <= 86; x++) setPx(out, x, 43, CAT_TONGUE)
  } else if (mouthMode === 3) {
    setPx(out, 85, 41, CAT_MOUTH_DARK)
    setPx(out, 86, 41, CAT_MOUTH_DARK)
    setPx(out, 85, 42, CAT_TONGUE_DARK)
    setPx(out, 86, 42, CAT_MOUTH_DARK)
  }

  return out
}

function buildCatFrame({
  tailDeg = 0,
  headDeg = 0,
  headDx = 0,
  headDy = 0,
  bobDy = 0,
  leanDx = 0,
  leg1Dx = 0, leg1Dy = 0,
  leg2Dx = 0, leg2Dy = 0,
  leg3Dx = 0, leg3Dy = 0,
  leg4Dx = 0, leg4Dy = 0,
  pushMode = false,
  eyeMode = null,
  mouthMode = 0,
} = {}) {
  const src = eyeMode || mouthMode ? paintCatFace(catSrc, eyeMode, mouthMode) : catSrc
  const dst = createPng(104, 104)

  warpOverlay(dst, src, (x, y) => {
    let sx = x
    let sy = y

    // Smooth torso breathing bob & forward/back lean (paws stay planted at bottom)
    sy -= bobDy * smoothstep(97, 68, y)
    sx -= leanDx * smoothstep(97, 46, y)

    // Smooth head tilt & nod (zero neck cut)
    if (headDeg !== 0 || headDx !== 0 || headDy !== 0) {
      const wHead = smoothstep(54, 62, x) * smoothstep(53, 44, y)
      if (wHead > 0.001) {
        const [rx, ry] = invRotate(sx - headDx * wHead, sy - headDy * wHead, 73, 47, headDeg * wHead)
        sx = rx
        sy = ry
      }
    }

    // Smooth flexible tail wave from root (20, 48)
    if (tailDeg !== 0) {
      const wTail = smoothstep(28, 17, x) * smoothstep(51, 34, y)
      if (wTail > 0.001) {
        const [rx, ry] = invRotate(sx, sy, 20, 48, tailDeg * wTail)
        sx = rx
        sy = ry
      }
    }

    // Smooth 4-leg stride / front-paw push using disjoint feathered X windows
    const wLegY = pushMode ? smoothstep(70, 84, y) : smoothstep(73, 86, y)
    if (wLegY > 0.001) {
      const w1 = wLegY * band(x, 11, 30, 2.0)
      const w2 = wLegY * band(x, 32, 51, 2.0)
      const w3 = wLegY * band(x, 54, 72, 1.3)
      const w4 = wLegY * band(x, 75, 94, 1.3)
      sx -= leg1Dx * w1 + leg2Dx * w2 + leg3Dx * w3 + leg4Dx * w4
      sy -= leg1Dy * w1 + leg2Dy * w2 + leg3Dy * w3 + leg4Dy * w4
    }

    return [sx, sy]
  })

  return finalizeFrame(dst)
}

// 1. jorgito-idle (4 frames)
const jorgitoIdle = [
  buildCatFrame({ tailDeg: -5, bobDy: 0 }),
  buildCatFrame({ tailDeg: 2, bobDy: -1 }),
  buildCatFrame({ tailDeg: 7, bobDy: -1 }),
  buildCatFrame({ tailDeg: 0, bobDy: 0, eyeMode: 'blink' }),
]

// 2. jorgito-walk (8 frames) — smooth diagonal quadruped stride
const catWalkDx = [-4, -2.5, 0, 2.5, 4, 2.5, 0, -2.5]
const catWalkBob = [0, -1, -1.5, -1, 0, -1, -1.5, -1]
const jorgitoWalk = catWalkDx.map((dx, i) => {
  const b = catWalkBob[i]
  const liftA = dx > 0 ? -2.5 * (dx / 4) : 0
  const liftB = dx < 0 ? -2.5 * (-dx / 4) : 0
  return buildCatFrame({
    tailDeg: Math.sin((i / 8) * Math.PI * 2) * 9,
    bobDy: b,
    headDeg: Math.sin((i / 8) * Math.PI * 2) * 2,
    leg1Dx: dx, leg1Dy: liftA,
    leg4Dx: dx, leg4Dy: liftA,
    leg2Dx: -dx, leg2Dy: liftB,
    leg3Dx: -dx, leg3Dy: liftB,
  })
})

// 3. jorgito-speak (4 frames)
const jorgitoSpeak = [
  buildCatFrame({ mouthMode: 0, headDeg: 0, tailDeg: -3 }),
  buildCatFrame({ mouthMode: 1, headDeg: -2, tailDeg: 1 }),
  buildCatFrame({ mouthMode: 2, headDeg: -3, tailDeg: 4 }),
  buildCatFrame({ mouthMode: 3, headDeg: -1, tailDeg: 0 }),
]

// 4. jorgito-push-door (6 frames) — front paws reach & push seamlessly from chest
const jorgitoPushDoor = [0, 1, 2, 3, 4, 5].map((i) => {
  const push = Math.sin((i / 6) * Math.PI * 2)
  return buildCatFrame({
    pushMode: true,
    leanDx: 3 + push * 1.5,
    headDeg: -3,
    tailDeg: -9 + push * 4,
    leg3Dx: 3 + push * 2.5, leg3Dy: -5 - push * 1.5,
    leg4Dx: 4 + push * 2.5, leg4Dy: -6 - push * 1.5,
  })
})

// 5. jorgito-surprise (3 frames)
const jorgitoSurprise = [
  buildCatFrame({ leanDx: -1, bobDy: -1, tailDeg: 8, eyeMode: 'surprise', mouthMode: 3 }),
  buildCatFrame({ leanDx: -3, bobDy: -2, headDeg: -3, tailDeg: 12, eyeMode: 'surprise', mouthMode: 3 }),
  buildCatFrame({ leanDx: -2, bobDy: -1, headDeg: -2, tailDeg: 10, eyeMode: 'surprise', mouthMode: 3 }),
]

// 6. jorgito-curious (4 frames)
const jorgitoCurious = [
  buildCatFrame({ headDeg: 4, tailDeg: 2 }),
  buildCatFrame({ headDeg: 9, bobDy: -0.5, tailDeg: 6 }),
  buildCatFrame({ headDeg: 11, bobDy: -0.5, tailDeg: 8 }),
  buildCatFrame({ headDeg: 6, tailDeg: 4 }),
]

// 7. jorgito-happy (3 frames)
const jorgitoHappy = [
  buildCatFrame({ eyeMode: 'happy', mouthMode: 1, bobDy: 0, tailDeg: -6 }),
  buildCatFrame({ eyeMode: 'happy', mouthMode: 2, bobDy: -1, tailDeg: 6 }),
  buildCatFrame({ eyeMode: 'happy', mouthMode: 1, bobDy: 0, tailDeg: 0 }),
]

saveSheet('jorgito-idle.png', jorgitoIdle)
saveSheet('jorgito-walk.png', jorgitoWalk)
saveSheet('jorgito-speak.png', jorgitoSpeak)
saveSheet('jorgito-push-door.png', jorgitoPushDoor)
saveSheet('jorgito-surprise.png', jorgitoSurprise)
saveSheet('jorgito-curious.png', jorgitoCurious)
saveSheet('jorgito-happy.png', jorgitoHappy)

renderContactSheet(
  [
    { name: 'idle', frames: jorgitoIdle },
    { name: 'walk', frames: jorgitoWalk },
    { name: 'speak', frames: jorgitoSpeak },
    { name: 'push-door', frames: jorgitoPushDoor },
    { name: 'surprise', frames: jorgitoSurprise },
    { name: 'curious', frames: jorgitoCurious },
    { name: 'happy', frames: jorgitoHappy },
  ],
  104,
  104,
  'jorgito-sheets.png',
  2,
)

// -----------------------------------------------------------------------------
// PAQUITO (116x116, facing LEFT) — connected components + smooth inverse warp
// -----------------------------------------------------------------------------
const mouseSrc = readPng('mouse-professor.png')
const magicSrc = readPng('mouse-hat-magic.png')

const M_OUTLINE = [36, 26, 18, 255]
const M_MOUTH_DARK = [74, 38, 32, 255]
const M_TONGUE = [207, 114, 110, 255]
const M_TONGUE_DARK = [196, 104, 100, 255]

// Isolate pink tail via BFS (zero overlap with brown coat elbow)
const { comp: mTailComp } = extractComponent(
  mouseSrc,
  102,
  71,
  (x, y) => x >= 81 && !(x <= 86 && y <= 91),
)
// Isolate wand + gloved hand + extended right sleeve via BFS
const { comp: mArmComp } = extractComponent(
  mouseSrc,
  10,
  29,
  (x, y) => x <= 42 && y >= 25 && y <= 74,
)

// Uncut bodyBase (head + hat + torso + both legs) keeping shoulder & tail root intact
const mBodyBase = clonePng(mouseSrc)
for (let y = 0; y < mBodyBase.height; y++) {
  for (let x = 0; x < mBodyBase.width; x++) {
    if (x <= 38 && getPx(mArmComp, x, y)[3] > 0) clearPx(mBodyBase, x, y)
    if (x >= 84 && getPx(mTailComp, x, y)[3] > 0) clearPx(mBodyBase, x, y)
  }
}

function paintMouseFace(base, eyeMode, mouthMode) {
  const out = clonePng(base)

  if (eyeMode === 'blink' || eyeMode === 'happy') {
    for (let y = 38; y <= 46; y++) {
      for (let x = 45; x <= 68; x++) {
        const inL = Math.hypot((x - 48.5) / 2.6, (y - 41.5) / 2.6) <= 1
        const inR = Math.hypot((x - 64.2) / 3.0, (y - 42.0) / 2.6) <= 1
        if (inL || inR) {
          const fur = getPx(base, x, y - 5)
          if (fur[3] > 0) setPx(out, x, y, fur)
        }
      }
    }
    if (eyeMode === 'blink') {
      for (let x = 46; x <= 50; x++) setPx(out, x, 42, M_OUTLINE)
      for (let x = 62; x <= 66; x++) setPx(out, x, 42, M_OUTLINE)
    } else {
      for (const [x, y] of [
        [46, 42], [47, 41], [48, 40], [49, 41], [50, 42],
        [62, 42], [63, 41], [64, 40], [65, 41], [66, 42],
      ]) {
        setPx(out, x, y, M_OUTLINE)
      }
    }
  } else if (eyeMode === 'think') {
    for (let x = 61; x <= 66; x++) setPx(out, x, 35, M_OUTLINE)
  }

  // Organic rounded mouth clusters matching mouse-hat-magic.png (no white fangs)
  if (mouthMode === 1) {
    for (let x = 52; x <= 54; x++) setPx(out, x, 53, M_MOUTH_DARK)
    setPx(out, 53, 54, M_TONGUE_DARK)
  } else if (mouthMode === 2) {
    for (let x = 52; x <= 54; x++) setPx(out, x, 52, M_MOUTH_DARK)
    for (let x = 51; x <= 55; x++) setPx(out, x, 53, M_MOUTH_DARK)
    for (let x = 52; x <= 54; x++) setPx(out, x, 54, M_TONGUE)
  } else if (mouthMode === 3) {
    setPx(out, 53, 53, M_MOUTH_DARK)
    setPx(out, 54, 53, M_MOUTH_DARK)
    setPx(out, 53, 54, M_TONGUE_DARK)
    setPx(out, 54, 54, M_MOUTH_DARK)
  }

  return out
}

function buildMouseFrame({
  armDeg = 0,
  tailDeg = 0,
  headDeg = 0,
  bobDy = 0,
  leanDx = 0,
  torsoDx = 0,
  legLDx = 0, legLDy = 0,
  legRDx = 0, legRDy = 0,
  eyeMode = null,
  mouthMode = 0,
} = {}) {
  const bodySrc = eyeMode || mouthMode ? paintMouseFace(mBodyBase, eyeMode, mouthMode) : mBodyBase
  const dst = createPng(116, 116)

  // 1) Flexible pink tail behind body (root stays locked at (82, 97))
  warpOverlay(dst, mTailComp, (x, y) => {
    const ux = x - torsoDx - leanDx * smoothstep(108, 52, y)
    const uy = y - bobDy * smoothstep(106, 70, y)
    if (tailDeg === 0) return [ux, uy]
    const wTail = smoothstep(0, 14, Math.hypot(ux - 82, uy - 97))
    return invRotate(ux, uy, 82, 97, tailDeg * wTail)
  })

  // 2) Uncut bodyBase (head + top hat + torso + both legs)
  warpOverlay(dst, bodySrc, (x, y) => {
    let sx = x - torsoDx
    let sy = y - bobDy * smoothstep(106, 70, y)
    sx -= leanDx * smoothstep(108, 52, y)

    // Unified head + top hat tilt (zero neck or hat-brim slit)
    if (headDeg !== 0) {
      const wHead = smoothstep(59, 51, y) * smoothstep(33, 40, x)
      if (wHead > 0.001) {
        const [rx, ry] = invRotate(sx, sy, 58, 55, headDeg * wHead)
        sx = rx
        sy = ry
      }
    }

    // Smooth 2-leg bipedal stride
    const wLegY = smoothstep(92, 103, y)
    if (wLegY > 0.001) {
      const wL = wLegY * band(x, 38, 58, 2)
      const wR = wLegY * band(x, 60, 79, 2)
      sx -= legLDx * wL + legRDx * wR
      sy -= legLDy * wL + legRDy * wR
    }

    return [sx, sy]
  })

  // 3) Rigid wand/hand blended smoothly into shoulder stub across x = 36..43
  warpOverlay(dst, mArmComp, (x, y) => {
    const ux = x - torsoDx - leanDx * smoothstep(108, 52, y)
    const uy = y - bobDy * smoothstep(106, 70, y)
    if (armDeg === 0) return [ux, uy]
    const wArm = smoothstep(43, 36, ux)
    return invRotate(ux, uy, 43, 66, armDeg * wArm)
  })

  return finalizeFrame(dst)
}

// 8. paquito-idle (4 frames)
const paquitoIdle = [
  buildMouseFrame({ tailDeg: -5, armDeg: 0, bobDy: 0 }),
  buildMouseFrame({ tailDeg: 2, armDeg: 3, bobDy: -1 }),
  buildMouseFrame({ tailDeg: 6, armDeg: 5, bobDy: -1 }),
  buildMouseFrame({ tailDeg: 0, armDeg: 1, bobDy: 0, eyeMode: 'blink' }),
]

// 9. paquito-walk (8 frames)
const mWalkDx = [-3.5, -2, 0, 2, 3.5, 2, 0, -2]
const paquitoWalk = mWalkDx.map((dx, i) => {
  const b = catWalkBob[i]
  return buildMouseFrame({
    bobDy: b,
    legLDx: dx, legLDy: dx < 0 ? -2 : 0,
    legRDx: -dx, legRDy: -dx < 0 ? -2 : 0,
    armDeg: -(dx / 3.5) * 9,
    tailDeg: Math.sin((i / 8) * Math.PI * 2) * 8,
  })
})

// 10. paquito-speak (4 frames)
const paquitoSpeak = [
  buildMouseFrame({ mouthMode: 0, armDeg: 0, tailDeg: -2 }),
  buildMouseFrame({ mouthMode: 1, armDeg: 4, headDeg: -1, tailDeg: 1 }),
  buildMouseFrame({ mouthMode: 2, armDeg: 8, headDeg: -2, tailDeg: 4 }),
  buildMouseFrame({ mouthMode: 3, armDeg: 3, headDeg: -1, tailDeg: 0 }),
]

// 11. paquito-point (8 frames: +24 down to -18 -> sweeps UP-LEFT to DOWN-LEFT inside 116x116)
const pointAngles = [24, 18, 12, 6, 0, -6, -12, -18]
const pointWandTips = []
const paquitoPoint = pointAngles.map((deg, idx) => {
  const shiftX = idx >= 6 ? 2 : 0
  const tip = transformPoint(10, 29, 43, 66, deg, shiftX, 0)
  pointWandTips.push({
    frameIndex: idx,
    angleDeg: deg,
    wandTipNorm: { x: +(tip.x / 116).toFixed(4), y: +(tip.y / 116).toFixed(4) },
  })
  return buildMouseFrame({
    torsoDx: shiftX,
    armDeg: deg,
    headDeg: -deg * 0.14,
    tailDeg: -deg * 0.15,
  })
})

// 12. paquito-hat-pop (6 frames from mouse-hat-magic.png — smooth tail + blended hat tilt)
const { comp: magTailComp } = extractComponent(
  magicSrc,
  100,
  65,
  (x, y) => x >= 82 && y >= 48 && y <= 96,
)
const { comp: magHatComp } = extractComponent(
  magicSrc,
  20,
  72,
  (x, y) => x >= 2 && x <= 44 && y >= 50 && y <= 96,
)
const magBodyBase = clonePng(magicSrc)
for (let y = 0; y < magBodyBase.height; y++) {
  for (let x = 0; x < magBodyBase.width; x++) {
    // Strip static sparkles so we can animate crisp rising sparkles per frame
    if (x >= 4 && x <= 31 && y >= 22 && y <= 50) clearPx(magBodyBase, x, y)
    if (x >= 84 && getPx(magTailComp, x, y)[3] > 0) clearPx(magBodyBase, x, y)
    if (x <= 36 && getPx(magHatComp, x, y)[3] > 0) clearPx(magBodyBase, x, y)
  }
}

const hatTilts = [6, 2, -6, -10, -5, -1]
const hatDys = [0, -1, -3, -2, -1, 0]
const paquitoHatPop = hatTilts.map((deg, i) => {
  const dst = createPng(116, 116)
  const bob = i === 2 || i === 3 ? -2 : i === 1 || i === 4 ? -1 : 0
  warpOverlay(dst, magTailComp, (x, y) => {
    const uy = y - bob * smoothstep(106, 70, y)
    const wTail = smoothstep(0, 14, Math.hypot(x - 82, uy - 88))
    return invRotate(x, uy, 82, 88, Math.sin(i * 1.1) * 7 * wTail)
  })
  warpOverlay(dst, magBodyBase, (x, y) => [x, y - bob * smoothstep(106, 70, y)])
  warpOverlay(dst, magHatComp, (x, y) => {
    const uy = y - bob - hatDys[i]
    const wHat = smoothstep(44, 35, x)
    return invRotate(x, uy, 39, 68, deg * wHat)
  })
  const spread = i / 5
  drawSparkle(dst, Math.round(22 - spread * 8), Math.round(48 - spread * 22), i % 2 === 0 ? 3 : 2)
  drawSparkle(dst, Math.round(14 - spread * 4), Math.round(42 - spread * 16), i % 2 === 1 ? 3 : 1)
  drawSparkle(dst, Math.round(28 + spread * 4), Math.round(44 - spread * 18), i === 3 ? 3 : 2)
  return finalizeFrame(dst)
})

// 13. paquito-think (4 frames)
const paquitoThink = [
  buildMouseFrame({ armDeg: -14, headDeg: 4, eyeMode: 'think', tailDeg: -3 }),
  buildMouseFrame({ armDeg: -18, headDeg: 7, eyeMode: 'think', tailDeg: 2 }),
  buildMouseFrame({ armDeg: -18, headDeg: 7, eyeMode: 'think', tailDeg: 5 }),
  buildMouseFrame({ armDeg: -14, headDeg: 5, eyeMode: 'think', tailDeg: 0 }),
]

// 14. paquito-push-door (6 frames)
const paquitoPushDoor = [0, 1, 2, 3, 4, 5].map((i) => {
  const push = Math.sin((i / 6) * Math.PI * 2)
  return buildMouseFrame({
    leanDx: -3 - (push + 1) * 1.2,
    headDeg: 3,
    armDeg: -6 + push * 7,
    legLDx: -2,
    legRDx: 2,
    tailDeg: 9 + push * 4,
  })
})

// 15. paquito-wave (4 frames)
const paquitoWave = [
  buildMouseFrame({ armDeg: 16, eyeMode: 'happy', mouthMode: 1, tailDeg: -5 }),
  buildMouseFrame({ armDeg: 26, eyeMode: 'happy', mouthMode: 2, bobDy: -1, tailDeg: 5 }),
  buildMouseFrame({ armDeg: 20, eyeMode: 'happy', mouthMode: 1, tailDeg: 3 }),
  buildMouseFrame({ armDeg: 10, eyeMode: 'happy', mouthMode: 1, tailDeg: -2 }),
]

saveSheet('paquito-idle.png', paquitoIdle)
saveSheet('paquito-walk.png', paquitoWalk)
saveSheet('paquito-speak.png', paquitoSpeak)
saveSheet('paquito-point.png', paquitoPoint)
saveSheet('paquito-hat-pop.png', paquitoHatPop)
saveSheet('paquito-think.png', paquitoThink)
saveSheet('paquito-push-door.png', paquitoPushDoor)
saveSheet('paquito-wave.png', paquitoWave)

renderContactSheet(
  [
    { name: 'idle', frames: paquitoIdle },
    { name: 'walk', frames: paquitoWalk },
    { name: 'speak', frames: paquitoSpeak },
    { name: 'point', frames: paquitoPoint },
    { name: 'hat-pop', frames: paquitoHatPop },
    { name: 'think', frames: paquitoThink },
    { name: 'push-door', frames: paquitoPushDoor },
    { name: 'wave', frames: paquitoWave },
  ],
  116,
  116,
  'paquito-sheets.png',
  2,
)

console.log('POINT_WAND_TIPS =', JSON.stringify(pointWandTips))
