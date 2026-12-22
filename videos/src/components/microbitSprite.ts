import { PixelCanvas, type RleRect } from '../pixelEngine'
import { RAMP } from '../spritesV2'

export type MicrobitSpriteMatrixMode = 'ok' | 'ghost' | 'tortoise' | 'sad' | 'no'

export interface MicrobitSpriteOptions {
  matrixMode: MicrobitSpriteMatrixMode
  blinkOn: boolean
  p0Active: boolean
  usbPulse: boolean
}

/** Native sprite size in true pixel-art units (scale by an integer factor). */
export const MICROBIT_SPRITE_W = 64
export const MICROBIT_SPRITE_H = 48
export const MICROBIT_SPRITE_SCALE = 3

const MATRIX_PATTERNS: Record<MicrobitSpriteMatrixMode, readonly string[]> = {
  ok: ['00000', '01010', '00000', '10001', '01110'],
  ghost: ['01110', '10101', '11111', '11111', '10101'],
  tortoise: ['00000', '01110', '11111', '01010', '00000'],
  sad: ['00000', '01010', '00000', '01110', '10001'],
  no: ['10001', '01010', '00100', '01010', '10001'],
}

const C = {
  ink: RAMP.ink,
  woodDeep: '#2f1e10',
  woodDark: '#4c3220',
  woodMid: '#5f3f27',
  woodLight: '#754f34',
  pcbDeep: RAMP.pcbDeep,
  pcbBody: RAMP.pcbBody,
  pcbBevel: RAMP.pcbBevel,
  pcbShadow: '#15171b',
  pcbWell: '#0f0d0e',
  cavity: '#261e20',
  cavityDark: '#170f12',
  silkRed: '#d94a38',
  silkYellow: '#e3b544',
  silkGreen: '#498c63',
  silkBlue: '#3c7fa6',
  goldDark: RAMP.goldDark,
  goldMid: RAMP.goldMid,
  goldLight: RAMP.goldLight,
  metalDark: RAMP.metalDark,
  metalMid: RAMP.metalMid,
  metalLight: RAMP.metalLight,
  ledDim: RAMP.ledDim,
  ledMid: RAMP.ledMid,
  ledBright: RAMP.ledBright,
  ledCore: RAMP.ledCore,
  okDark: '#2f6b4b',
  okMid: '#6ec48c',
  okHigh: '#d5ffe4',
  pulse: '#6ec3ff',
} as const

function drawButton(c: PixelCanvas, x: number, y: number): void {
  c.roundedRect(x, y, 8, 8, 2, C.ink)
  c.roundedRect(x + 1, y + 1, 6, 6, 1, C.metalDark)
  c.rect(x + 2, y + 2, 4, 4, C.metalMid)
  c.rect(x + 2, y + 2, 3, 1, C.metalLight)
  c.rect(x + 3, y + 3, 2, 2, C.pcbDeep)
  c.set(x + 3, y + 3, C.pcbBevel)
}

/**
 * Pixel-art micro:bit v2 on its wooden wall mount, drawn on a native 64x48 grid
 * so it matches the character sprites when scaled by 3 (~2.8 px per sprite pixel).
 * Includes USB port, touch logo, mic LED, A/B buttons, 5x5 matrix, gold edge
 * connector, P0 alert LED on the mount and blinking P0 ring pad.
 */
export function buildMicrobitSpriteRects(opts: MicrobitSpriteOptions): RleRect[] {
  const c = new PixelCanvas(MICROBIT_SPRITE_W, MICROBIT_SPRITE_H)

  // Wooden wall mount frame
  c.roundedRect(0, 0, 64, 48, 2, C.ink)
  c.roundedRect(1, 1, 62, 46, 2, C.woodDark)
  c.rect(3, 1, 58, 1, C.woodLight)
  c.rect(1, 3, 1, 42, C.woodMid)
  c.rect(3, 46, 58, 1, C.woodDeep)
  c.rect(62, 3, 1, 42, C.woodDeep)
  // Subtle wood grain marks
  c.rect(10, 2, 8, 1, C.woodMid)
  c.rect(45, 2, 7, 1, C.woodMid)
  c.rect(8, 45, 11, 1, C.woodDeep)
  c.rect(45, 45, 9, 1, C.woodDeep)
  // Corner screws
  for (const [sx, sy] of [
    [2, 2],
    [60, 2],
    [2, 44],
    [60, 44],
  ]) {
    c.rect(sx, sy, 2, 2, C.metalDark)
    c.set(sx, sy, C.metalLight)
  }

  // Matte-black PCB body
  c.roundedRect(4, 4, 56, 40, 2, C.ink)
  c.roundedRect(5, 5, 54, 38, 1, C.pcbDeep)
  c.roundedRect(6, 6, 52, 36, 1, C.pcbBody)
  c.rect(8, 6, 48, 1, C.pcbBevel)
  c.rect(6, 8, 1, 31, C.pcbBevel)
  c.rect(8, 41, 48, 1, C.pcbShadow)

  // Silkscreen corner triangles (red, yellow, green, blue)
  for (let i = 0; i < 4; i += 1) {
    c.rect(7, 7 + i, 4 - i, 1, C.silkRed)
    c.rect(12, 7 + i, 4 - i, 1, C.silkYellow)
    c.rect(7, 11 + i, 4 - i, 1, C.silkGreen)
    c.rect(57 - (3 - i), 7 + i, 4 - i, 1, C.silkBlue)
  }

  // Gold capacitive touch logo
  c.roundedRect(25, 7, 14, 4, 2, C.goldDark)
  c.roundedRect(26, 8, 12, 2, 1, C.goldMid)
  c.rect(27, 8, 9, 1, C.goldLight)
  c.set(28, 9, C.pcbDeep)
  c.rect(29, 9, 5, 1, C.goldDark)
  c.set(34, 9, C.pcbDeep)

  // v2 microphone pinhole and indicator LED
  c.rect(43, 8, 3, 2, C.pcbDeep)
  c.set(44, 8, C.pcbBevel)
  c.rect(47, 8, 2, 2, '#4a2a20')
  c.set(47, 8, '#b5563a')

  // Tactile buttons A (left) and B (right)
  drawButton(c, 8, 15)
  drawButton(c, 48, 15)

  // Recessed 5x5 LED matrix housing
  c.roundedRect(20, 11, 23, 23, 2, C.ink)
  c.roundedRect(21, 12, 21, 21, 1, C.pcbDeep)
  c.rect(22, 13, 19, 19, C.pcbWell)

  const pattern = MATRIX_PATTERNS[opts.matrixMode]
  const isOk = opts.matrixMode === 'ok'
  const redOn = opts.blinkOn || opts.matrixMode !== 'no'
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const gx = 22 + col * 4
      const gy = 13 + row * 4
      const active = pattern[row][col] === '1'
      if (!active) {
        c.rect(gx, gy, 3, 3, C.cavity)
        c.set(gx + 1, gy + 1, C.cavityDark)
        continue
      }
      if (isOk) {
        c.rect(gx, gy, 3, 3, C.okDark)
        c.rect(gx, gy, 2, 2, C.okMid)
        c.set(gx, gy, C.okHigh)
      } else if (redOn) {
        c.rect(gx, gy, 3, 3, C.ledMid)
        c.rect(gx, gy, 2, 2, C.ledBright)
        c.set(gx, gy, C.ledCore)
      } else {
        c.rect(gx, gy, 3, 3, C.ledDim)
        c.rect(gx, gy, 2, 2, C.ledMid)
      }
    }
  }

  // Gold edge connector teeth
  c.rect(7, 35, 50, 4, C.goldDark)
  for (let x = 7; x < 57; x += 2) {
    c.rect(x, 35, 1, 3, C.goldMid)
    c.set(x, 35, C.goldLight)
  }

  // Five perforated ring pads: P0, 1, 2, 3V, GND
  const ringX = [13, 23, 32, 41, 51]
  ringX.forEach((rx, idx) => {
    const isP0 = idx === 0 && opts.p0Active
    c.circle(rx, 38, 3.4, C.ink)
    c.circle(rx, 38, 2.9, isP0 ? C.ledMid : C.goldDark)
    c.circle(rx, 38, 2.1, isP0 ? C.ledBright : C.goldMid)
    c.set(rx - 1, 37, isP0 ? C.ledCore : C.goldLight)
    c.circle(rx, 38, 1.2, C.pcbDeep)
  })

  // Top micro-USB port protruding above the PCB
  c.rect(25, 1, 14, 5, C.ink)
  c.rect(26, 1, 12, 3, C.metalDark)
  c.rect(27, 1, 10, 2, C.metalMid)
  c.rect(28, 1, 3, 1, C.metalLight)
  c.rect(28, 3, 8, 1, opts.usbPulse ? C.pulse : C.pcbDeep)

  // P0 alert LED module on the right edge of the mount
  const p0Led = opts.p0Active ? (opts.blinkOn ? '#ff644f' : '#c9382a') : '#4d6f5a'
  c.rect(58, 20, 6, 6, C.ink)
  c.rect(59, 21, 4, 4, C.metalDark)
  c.rect(60, 22, 2, 2, p0Led)
  if (opts.p0Active && opts.blinkOn) c.set(60, 22, C.ledCore)

  return c.toRleRects()
}
