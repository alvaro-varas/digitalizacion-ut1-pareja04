import { PixelCanvas, type RleRect } from './pixelEngine'

// Hue-shifted warm artisan ramps (dark shadows cooler, highlights warmer)
export const RAMP = {
  ink: '#211612',
  seloutWarm: '#3b261b',

  // Mouse fur ramp (cool slate-taupe shadow -> warm parchment highlight)
  mouseShadow: '#4f4c50',
  mouseMid: '#86817d',
  mouseLight: '#b9b2aa',
  mouseHigh: '#dfd8cf',
  mousePinkShadow: '#b87678',
  mousePink: '#dea09c',
  mousePinkLight: '#f2c4bd',

  // Apron & leather
  apronShadow: '#cfc3ae',
  apronMid: '#ede4d3',
  apronHigh: '#fbf7ee',
  leatherDark: '#592e18',
  leatherMid: '#8b4922',
  leatherLight: '#b86e35',
  brass: '#e3bb56',
  brassDark: '#a67c2c',

  // Ginger tabby cat ramp (deep mahogany shadow -> golden ginger highlight)
  catStripe: '#6e3214',
  catDark: '#9e4c1e',
  catMid: '#d47f38',
  catLight: '#efa85a',
  catHigh: '#fbd18e',
  catCreamShadow: '#d9c2a3',
  catCream: '#f6e7d0',

  // Aged Zamora cheese
  rindDark: '#966622',
  rindMid: '#c48f35',
  cheeseMid: '#e8c468',
  cheeseLight: '#f7dfa0',
  cheeseHigh: '#fcf0cb',
  cheeseHole: '#b8832c',

  // Eyes / highlights
  ivory: '#fffdf7',
  eyeDark: '#1b1416',
  pupilBlue: '#3b4a5e',

  // micro:bit v2 board colors
  pcbDeep: '#131418',
  pcbBody: '#1e2026',
  pcbBevel: '#323640',
  pcbSilk: '#555b69',
  metalDark: '#69717c',
  metalMid: '#a5adb8',
  metalLight: '#d8dee6',
  goldDark: '#9c7823',
  goldMid: '#d6ab3f',
  goldLight: '#f5d97a',
  ledOff: '#2e1e20',
  ledDim: '#592121',
  ledMid: '#cc352b',
  ledBright: '#ff5d47',
  ledCore: '#ffd6c4',
} as const

export interface MouseOptions {
  pose: 'idle' | 'pointUp' | 'pointBoard'
  talkOpen?: boolean
  blink?: boolean
  bobY?: number
}

/**
 * Artisan Guide Mouse rendered at true 1x logical pixels (56x64).
 * Light direction: top-left. Faces left towards the shelf / cat / micro:bit panel.
 */
export function buildMouseRects(opts: MouseOptions): RleRect[] {
  const c = new PixelCanvas(56, 64)
  const bob = opts.bobY ?? 0
  const by = 4 + bob

  // Tail curling gently behind on the right
  c.thickLine(36, 48 + bob, 44, 46 + bob, 1.3, RAMP.mousePinkShadow)
  c.thickLine(44, 46 + bob, 49, 40 + bob, 1.1, RAMP.mousePink)
  c.thickLine(49, 40 + bob, 47, 34 + bob, 0.9, RAMP.mousePinkLight)

  // Back & front legs/feet
  c.ellipse(21, 56, 4, 3, RAMP.mousePinkShadow)
  c.ellipse(20, 55, 3, 2, RAMP.mousePink)
  c.ellipse(32, 56, 4, 3, RAMP.mousePinkShadow)
  c.ellipse(31, 55, 3, 2, RAMP.mousePink)

  // Plump torso (shifted-shape cel shading)
  c.ellipse(27, 42 + bob, 11, 13, RAMP.mouseShadow)
  c.ellipse(26, 41 + bob, 10, 12, RAMP.mouseMid, 'opaque')
  c.ellipse(25, 39 + bob, 7, 9, RAMP.mouseLight, 'opaque')

  // Artisan cheesemaker apron (front panel)
  c.polyFill(
    [
      [18, 34 + bob],
      [33, 34 + bob],
      [35, 52 + bob],
      [17, 52 + bob],
    ],
    RAMP.apronShadow,
  )
  c.polyFill(
    [
      [18, 34 + bob],
      [31, 34 + bob],
      [32, 50 + bob],
      [18, 50 + bob],
    ],
    RAMP.apronMid,
    'opaque',
  )
  c.rect(19, 35 + bob, 8, 12, RAMP.apronHigh, 'opaque')
  // Leather shoulder straps & belt
  c.rect(20, 30 + bob, 2, 12, RAMP.leatherDark)
  c.rect(20, 30 + bob, 1, 11, RAMP.leatherLight)
  c.rect(29, 30 + bob, 2, 12, RAMP.leatherDark)
  c.rect(29, 30 + bob, 1, 11, RAMP.leatherLight)
  c.rect(17, 41 + bob, 17, 3, RAMP.leatherMid)
  c.rect(17, 41 + bob, 17, 1, RAMP.leatherLight)
  c.rect(17, 43 + bob, 17, 1, RAMP.leatherDark)
  // Brass buckle
  c.rect(23, 41 + bob, 4, 3, RAMP.brassDark)
  c.rect(24, 41 + bob, 2, 2, RAMP.brass)
  // Apron pocket
  c.rect(21, 46 + bob, 7, 4, RAMP.apronShadow)
  c.rect(22, 47 + bob, 5, 2, RAMP.apronHigh)

  // Ears (far ear right, near ear left)
  c.circle(35, 11 + by, 7, RAMP.mouseShadow)
  c.circle(34, 10 + by, 6, RAMP.mouseMid, 'opaque')
  c.circle(34, 11 + by, 4, RAMP.mousePinkShadow, 'opaque')
  c.circle(33, 10 + by, 3, RAMP.mousePink, 'opaque')

  c.circle(17, 12 + by, 8, RAMP.mouseShadow)
  c.circle(16, 11 + by, 7, RAMP.mouseMid, 'opaque')
  c.circle(15, 10 + by, 5, RAMP.mouseLight, 'opaque')
  c.circle(17, 12 + by, 4.5, RAMP.mousePinkShadow, 'opaque')
  c.circle(16, 11 + by, 3.5, RAMP.mousePink, 'opaque')
  c.circle(15, 10 + by, 1.5, RAMP.mousePinkLight, 'opaque')

  // Head + expressive muzzle pointing left
  c.ellipse(26, 20 + by, 11, 9.5, RAMP.mouseShadow)
  c.ellipse(25, 19 + by, 10, 8.5, RAMP.mouseMid, 'opaque')
  c.ellipse(23, 17 + by, 7.5, 6, RAMP.mouseLight, 'opaque')
  c.ellipse(21, 15 + by, 4, 2.5, RAMP.mouseHigh, 'opaque')

  // Snout facing left
  c.ellipse(15, 22 + by, 5.5, 4, RAMP.mouseShadow)
  c.ellipse(15, 21 + by, 5, 3.5, RAMP.mouseLight, 'opaque')
  c.ellipse(14, 20 + by, 3, 2, RAMP.mouseHigh, 'opaque')
  // Pink nose
  c.ellipse(11, 21 + by, 2, 1.6, RAMP.mousePink)
  c.set(10, 20, RAMP.ivory)
  // Cute whiskers
  c.line(12, 23 + by, 7, 22 + by, RAMP.mouseHigh)
  c.line(12, 24 + by, 7, 25 + by, RAMP.mouseLight)

  // Eyes (blink or open with crisp glint)
  if (opts.blink) {
    c.rect(18, 18 + by, 3, 1, RAMP.eyeDark)
    c.rect(25, 18 + by, 3, 1, RAMP.eyeDark)
  } else {
    c.rect(18, 16 + by, 3, 4, RAMP.eyeDark)
    c.set(18, 16 + by, RAMP.ivory)
    c.set(20, 19 + by, RAMP.pupilBlue)

    c.rect(25, 16 + by, 3, 4, RAMP.eyeDark)
    c.set(25, 16 + by, RAMP.ivory)
    c.set(27, 19 + by, RAMP.pupilBlue)
  }

  // Soft friendly brow + rosy cheek
  c.rect(18, 14 + by, 3, 1, RAMP.mouseShadow)
  c.rect(25, 14 + by, 3, 1, RAMP.mouseShadow)
  c.rect(21, 21 + by, 2, 1, RAMP.mousePink)

  // Talking mouth
  if (opts.talkOpen) {
    c.rect(14, 24 + by, 4, 2, RAMP.ink)
    c.rect(15, 25 + by, 2, 1, RAMP.mousePink)
  } else {
    c.line(14, 24 + by, 17, 24 + by, RAMP.mouseShadow)
  }

  // Right resting arm on waist
  c.ellipse(34, 41 + bob, 3, 4, RAMP.mouseShadow)
  c.ellipse(34, 40 + bob, 2.2, 3.2, RAMP.mouseMid, 'opaque')
  c.circle(33, 43 + bob, 2, RAMP.mousePink)

  // Left arm + wooden pointer pose
  if (opts.pose === 'pointUp') {
    c.thickLine(19, 36 + bob, 11, 29 + bob, 2.2, RAMP.mouseLight)
    c.circle(10, 28 + bob, 2.2, RAMP.mousePink)
    // Wooden pointer stick aiming up-left at temperature badge / board
    c.line(10, 27 + bob, 2, 13 + bob, RAMP.leatherDark)
    c.line(9, 27 + bob, 1, 13 + bob, RAMP.leatherLight)
    c.set(1, 12 + bob, RAMP.brass)
  } else if (opts.pose === 'pointBoard') {
    c.thickLine(19, 36 + bob, 9, 25 + bob, 2.2, RAMP.mouseLight)
    c.circle(8, 24 + bob, 2.2, RAMP.mousePink)
    // Pointer aiming horizontally up-left toward the micro:bit showcase
    c.line(8, 23 + bob, 2, 10 + bob, RAMP.leatherDark)
    c.line(7, 23 + bob, 1, 10 + bob, RAMP.brass)
  } else {
    c.ellipse(18, 41 + bob, 2.8, 4, RAMP.mouseLight)
    c.circle(17, 43 + bob, 2, RAMP.mousePink)
  }

  c.outlineOutside(RAMP.ink, RAMP.seloutWarm)
  return c.toRleRects()
}

export interface CatOptions {
  pose: 'curious' | 'surprised'
  tailPhase?: 0 | 1 | 2
  talkOpen?: boolean
  blink?: boolean
}

/**
 * Curious Ginger Tabby Cat rendered at true 1x logical pixels (64x56).
 * Light direction: top-left. Faces right towards the cheese shelves / micro:bit panel.
 */
export function buildCatRects(opts: CatOptions): RleRect[] {
  const c = new PixelCanvas(64, 56)
  const surprised = opts.pose === 'surprised'
  const tailShift = opts.tailPhase === 1 ? 2 : opts.tailPhase === 2 ? -2 : 0
  const bodyY = surprised ? -3 : 0

  // Expressive ginger tabby tail with stripes
  if (surprised) {
    // Puffed vertical bottle-brush tail!
    c.thickLine(14, 34 + bodyY, 8, 21 + bodyY, 3.2, RAMP.catDark)
    c.thickLine(13, 33 + bodyY, 7, 20 + bodyY, 2.4, RAMP.catMid, 'opaque')
    c.thickLine(12, 31 + bodyY, 7, 19 + bodyY, 1.5, RAMP.catLight, 'opaque')
    c.rect(6, 23 + bodyY, 5, 2, RAMP.catStripe, 'opaque')
    c.rect(7, 28 + bodyY, 5, 2, RAMP.catStripe, 'opaque')
  } else {
    c.thickLine(16, 35, 9, 28, 2.4, RAMP.catDark)
    c.thickLine(9, 28, 8 + tailShift, 17, 2.1, RAMP.catMid)
    c.thickLine(8 + tailShift, 17, 11 + tailShift, 12, 1.7, RAMP.catLight)
    c.set(7 + tailShift, 20, RAMP.catStripe)
    c.set(8 + tailShift, 20, RAMP.catStripe)
    c.set(9 + tailShift, 20, RAMP.catStripe)
    c.set(7, 25, RAMP.catStripe)
    c.set(8, 25, RAMP.catStripe)
    c.set(9, 25, RAMP.catStripe)
  }

  // Far legs (darker for depth separation)
  c.rect(20, 40 + bodyY, 5, 9, RAMP.catDark)
  c.ellipse(23, 49 + bodyY, 3.5, 2, RAMP.catCreamShadow)
  c.rect(36, 40 + bodyY, 5, 9, RAMP.catDark)
  c.ellipse(39, 49 + bodyY, 3.5, 2, RAMP.catCreamShadow)

  // Torso (warm 4-step ginger ramp + tabby stripes + cream chest bib)
  c.ellipse(29, 36 + bodyY, 14, 9.5, RAMP.catDark)
  c.ellipse(29, 34.5 + bodyY, 13, 8.5, RAMP.catMid, 'opaque')
  c.ellipse(27, 32.5 + bodyY, 10, 5.5, RAMP.catLight, 'opaque')
  c.ellipse(25, 30.5 + bodyY, 6, 2.2, RAMP.catHigh, 'opaque')
  // Cream chest bib
  c.ellipse(39, 34 + bodyY, 5, 6.5, RAMP.catCreamShadow, 'opaque')
  c.ellipse(40, 33 + bodyY, 4, 5, RAMP.catCream, 'opaque')
  // Tabby back stripes
  c.rect(21, 27 + bodyY, 3, 7, RAMP.catStripe, 'opaque')
  c.rect(27, 26 + bodyY, 3, 8, RAMP.catStripe, 'opaque')
  c.rect(33, 27 + bodyY, 2, 7, RAMP.catStripe, 'opaque')

  // Near legs + soft cream paws
  if (surprised) {
    c.thickLine(19, 39 + bodyY, 15, 49 + bodyY, 2.3, RAMP.catMid)
    c.ellipse(15, 50 + bodyY, 3.2, 2, RAMP.catCream)
    c.thickLine(37, 39 + bodyY, 43, 49 + bodyY, 2.3, RAMP.catMid)
    c.ellipse(43, 50 + bodyY, 3.2, 2, RAMP.catCream)
  } else {
    c.rect(17, 39, 5, 10, RAMP.catMid)
    c.rect(17, 39, 2, 8, RAMP.catLight)
    c.ellipse(20, 49.5, 3.4, 2.1, RAMP.catCream)
    c.rect(33, 39, 5, 10, RAMP.catMid)
    c.rect(33, 39, 2, 8, RAMP.catLight)
    c.ellipse(36, 49.5, 3.4, 2.1, RAMP.catCream)
  }

  // Head position (tilted slightly up when curious)
  const hx = surprised ? 41 : 43
  const hy = surprised ? 20 + bodyY : 20

  // Pointed cat ears (perked forward vs pinned back in surprise)
  if (surprised) {
    c.polyFill(
      [
        [hx - 9, hy - 5],
        [hx - 15, hy - 11],
        [hx - 3, hy - 9],
      ],
      RAMP.catDark,
    )
    c.polyFill(
      [
        [hx - 9, hy - 6],
        [hx - 13, hy - 10],
        [hx - 5, hy - 8],
      ],
      RAMP.mousePink,
    )
    c.polyFill(
      [
        [hx + 2, hy - 9],
        [hx + 12, hy - 12],
        [hx + 9, hy - 3],
      ],
      RAMP.catMid,
    )
    c.polyFill(
      [
        [hx + 4, hy - 8],
        [hx + 10, hy - 10],
        [hx + 8, hy - 4],
      ],
      RAMP.mousePink,
    )
  } else {
    // Far ear
    c.polyFill(
      [
        [hx + 2, hy - 7],
        [hx + 7, hy - 16],
        [hx + 10, hy - 4],
      ],
      RAMP.catDark,
    )
    c.polyFill(
      [
        [hx + 4, hy - 7],
        [hx + 7, hy - 13],
        [hx + 8, hy - 6],
      ],
      RAMP.mousePinkShadow,
    )
    // Near ear
    c.polyFill(
      [
        [hx - 7, hy - 6],
        [hx - 5, hy - 16],
        [hx + 1, hy - 8],
      ],
      RAMP.catMid,
    )
    c.polyFill(
      [
        [hx - 5, hy - 7],
        [hx - 4, hy - 13],
        [hx - 1, hy - 8],
      ],
      RAMP.mousePink,
    )
  }

  // Head oval with cel shading
  c.ellipse(hx, hy, 10.5, 9.5, RAMP.catDark)
  c.ellipse(hx - 0.5, hy - 1, 9.5, 8.5, RAMP.catMid, 'opaque')
  c.ellipse(hx - 2, hy - 3, 7, 5, RAMP.catLight, 'opaque')
  c.ellipse(hx - 3, hy - 5, 4, 2, RAMP.catHigh, 'opaque')

  // Tabby forehead stripes
  c.rect(hx - 2, hy - 8, 2, 3, RAMP.catStripe, 'opaque')
  c.rect(hx + 2, hy - 7, 2, 3, RAMP.catStripe, 'opaque')
  c.rect(hx - 6, hy - 6, 2, 2, RAMP.catStripe, 'opaque')

  // Cream muzzle patch
  c.ellipse(hx + 3.5, hy + 4, 5.5, 4, RAMP.catCreamShadow, 'opaque')
  c.ellipse(hx + 4, hy + 3, 4.5, 3, RAMP.catCream, 'opaque')

  // Cute pink nose
  c.rect(hx + 4, hy + 2, 3, 2, RAMP.mousePink)
  c.set(hx + 4, hy + 2, RAMP.ivory)

  // Eyes (wide white surprise eyes vs warm curious eyes)
  if (surprised) {
    c.circle(hx - 2, hy - 1, 3.2, RAMP.ivory)
    c.rect(hx - 2, hy - 2, 2, 2, RAMP.eyeDark)
    c.set(hx - 2, hy - 2, RAMP.ivory)

    c.circle(hx + 6, hy - 1, 3, RAMP.ivory)
    c.rect(hx + 6, hy - 2, 2, 2, RAMP.eyeDark)
    c.set(hx + 6, hy - 2, RAMP.ivory)
  } else if (opts.blink) {
    c.rect(hx - 3, hy - 1, 4, 1, RAMP.eyeDark)
    c.rect(hx + 5, hy - 1, 3, 1, RAMP.eyeDark)
  } else {
    c.rect(hx - 3, hy - 3, 3, 4, RAMP.eyeDark)
    c.set(hx - 3, hy - 3, RAMP.ivory)
    c.set(hx - 1, hy, RAMP.pupilBlue)

    c.rect(hx + 5, hy - 3, 3, 4, RAMP.eyeDark)
    c.set(hx + 5, hy - 3, RAMP.ivory)
    c.set(hx + 7, hy, RAMP.pupilBlue)
  }

  // Talking / surprised mouth
  if (surprised || opts.talkOpen) {
    c.rect(hx + 4, hy + 5, 3, 2, RAMP.ink)
    c.set(hx + 5, hy + 6, RAMP.mousePink)
  } else {
    c.line(hx + 3, hy + 5, hx + 6, hy + 5, RAMP.catDark)
  }

  // Whiskers
  c.line(hx + 8, hy + 2, hx + 13, hy + 1, RAMP.catCream)
  c.line(hx + 8, hy + 4, hx + 13, hy + 5, RAMP.catCream)

  c.outlineOutside(RAMP.ink, RAMP.seloutWarm)
  return c.toRleRects()
}

/**
 * Aged Zamora cheese wheel with authentic pleita (esparto weave) rind band (40x24 true px).
 */
export function buildCheeseWheelRects(): RleRect[] {
  const c = new PixelCanvas(40, 24)
  // Cylindrical side body
  c.ellipse(20, 15, 16, 6, RAMP.rindDark)
  c.rect(4, 9, 32, 7, RAMP.rindDark)
  c.rect(5, 9, 28, 6, RAMP.rindMid, 'opaque')
  c.rect(6, 9, 18, 5, RAMP.cheeseMid, 'opaque')
  // Pleita (basket-weave) checker band along the side rind
  c.ditherRect(5, 11, 29, 4, RAMP.rindDark, 0.5, 'opaque')
  // Top flat face lit from top-left
  c.ellipse(20, 9, 16, 5.5, RAMP.rindMid)
  c.ellipse(19, 8.5, 15, 4.7, RAMP.cheeseMid, 'opaque')
  c.ellipse(17, 7.5, 12, 3.2, RAMP.cheeseLight, 'opaque')
  c.ellipse(14, 6.5, 6, 1.4, RAMP.cheeseHigh, 'opaque')
  // Subtle cheese rind pits
  c.rect(12, 9, 2, 1, RAMP.cheeseHole)
  c.rect(24, 8, 2, 1, RAMP.cheeseHole)
  c.rect(19, 10, 2, 1, RAMP.cheeseHole)
  c.outlineOutside(RAMP.ink)
  return c.toRleRects()
}

/**
 * Cut Zamora cheese wedge showing interior eyes (26x18 true px).
 */
export function buildCheeseWedgeRects(): RleRect[] {
  const c = new PixelCanvas(26, 18)
  // Right outer rind side
  c.polyFill(
    [
      [18, 3],
      [23, 8],
      [23, 14],
      [18, 15],
    ],
    RAMP.rindDark,
  )
  // Front cut face
  c.polyFill(
    [
      [3, 9],
      [18, 9],
      [18, 15],
      [3, 15],
    ],
    RAMP.cheeseMid,
  )
  c.rect(4, 10, 12, 4, RAMP.cheeseLight, 'opaque')
  // Top wedge face
  c.polyFill(
    [
      [3, 9],
      [18, 3],
      [22, 8],
      [18, 9],
    ],
    RAMP.cheeseLight,
  )
  c.rect(9, 6, 8, 2, RAMP.cheeseHigh, 'opaque')
  // Interior cheese eyes
  c.circle(7, 12, 1.1, RAMP.cheeseHole)
  c.circle(13, 11, 1.3, RAMP.cheeseHole)
  c.circle(11, 13, 0.9, RAMP.rindMid)
  c.outlineOutside(RAMP.ink)
  return c.toRleRects()
}

export interface MicrobitBoardOptions {
  matrixMode: 'ok' | 'ghost' | 'tortoise' | 'sad' | 'no'
  blinkOn: boolean
  p0Active: boolean
  usbPulse: boolean
  highlightPart: 'none' | 'sensors' | 'matrix' | 'p0' | 'usb'
}

const MATRIX_PATTERNS = {
  ok: [
    '00000',
    '01010',
    '00000',
    '10001',
    '01110',
  ],
  ghost: [
    '01110',
    '10101',
    '11111',
    '11111',
    '10101',
  ],
  tortoise: [
    '00000',
    '01110',
    '11111',
    '01010',
    '00000',
  ],
  sad: [
    '00000',
    '01010',
    '00000',
    '01110',
    '10001',
  ],
  no: [
    '10001',
    '01010',
    '00100',
    '01010',
    '10001',
  ],
} as const

/**
 * Detailed BBC micro:bit v2 pixel-art board (164x126 true px).
 * Features: micro-USB port, touch logo, v2 mic hole+LED, A/B buttons,
 * recessed 5x5 red LED matrix, and gold edge connector with 0/1/2/3V/GND rings.
 */
export function buildMicrobitBoardRects(opts: MicrobitBoardOptions): RleRect[] {
  const c = new PixelCanvas(164, 126)

  // Top micro-USB metallic port protruding above PCB
  c.rect(70, 2, 24, 12, RAMP.metalDark)
  c.rect(71, 3, 22, 10, RAMP.metalMid)
  c.rect(72, 3, 12, 8, RAMP.metalLight)
  c.rect(74, 5, 16, 4, RAMP.pcbDeep)
  if (opts.usbPulse) {
    c.rect(76, 6, 12, 2, '#6ec3ff')
  }

  // Main matte-black rounded PCB body
  c.roundedRect(8, 10, 148, 104, 10, RAMP.pcbDeep)
  c.roundedRect(10, 12, 144, 100, 9, RAMP.pcbBody)
  // Subtle top-left bevel highlight
  c.line(19, 12, 144, 12, RAMP.pcbBevel)
  c.line(10, 20, 10, 102, RAMP.pcbBevel)

  // Iconic decorative silkscreen triangles (left & right corners)
  c.polyFill(
    [
      [14, 16],
      [34, 16],
      [14, 34],
    ],
    '#d94a38',
  )
  c.polyFill(
    [
      [38, 16],
      [50, 16],
      [38, 28],
    ],
    '#e3b544',
  )
  c.polyFill(
    [
      [14, 38],
      [26, 38],
      [14, 50],
    ],
    '#498c63',
  )
  c.polyFill(
    [
      [130, 16],
      [150, 16],
      [150, 34],
    ],
    '#3c7fa6',
  )

  // Gold capacitive touch logo (micro:bit v2 signature)
  c.roundedRect(68, 18, 28, 12, 6, RAMP.goldDark)
  c.roundedRect(70, 20, 24, 8, 4, RAMP.goldMid)
  c.rect(72, 21, 14, 2, RAMP.goldLight)
  c.circle(76, 24, 1.8, RAMP.pcbDeep)
  c.circle(88, 24, 1.8, RAMP.pcbDeep)
  c.rect(76, 23, 12, 2, RAMP.pcbDeep)

  // v2 Microphone indicator LED + pinhole
  c.circle(114, 24, 2, RAMP.pcbSilk)
  c.set(114, 24, RAMP.pcbDeep)
  c.rect(119, 23, 3, 2, opts.highlightPart === 'sensors' ? RAMP.ledBright : '#5e3c2a')

  // Button A (left)
  c.roundedRect(22, 48, 22, 22, 3, RAMP.metalDark)
  c.roundedRect(24, 50, 18, 18, 2, RAMP.metalMid)
  c.rect(25, 50, 14, 2, RAMP.metalLight)
  c.circle(33, 59, 6, RAMP.pcbDeep)
  c.circle(32, 58, 5, RAMP.pcbBevel)
  // Tactile corner rivets
  c.rect(25, 51, 2, 2, RAMP.pcbDeep)
  c.rect(39, 51, 2, 2, RAMP.pcbDeep)
  c.rect(25, 65, 2, 2, RAMP.pcbDeep)
  c.rect(39, 65, 2, 2, RAMP.pcbDeep)

  // Button B (right)
  c.roundedRect(120, 48, 22, 22, 3, RAMP.metalDark)
  c.roundedRect(122, 50, 18, 18, 2, RAMP.metalMid)
  c.rect(123, 50, 14, 2, RAMP.metalLight)
  c.circle(131, 59, 6, RAMP.pcbDeep)
  c.circle(130, 58, 5, RAMP.pcbBevel)
  c.rect(123, 51, 2, 2, RAMP.pcbDeep)
  c.rect(137, 51, 2, 2, RAMP.pcbDeep)
  c.rect(123, 65, 2, 2, RAMP.pcbDeep)
  c.rect(137, 65, 2, 2, RAMP.pcbDeep)

  // Recessed central 5x5 LED matrix housing
  c.roundedRect(53, 35, 58, 56, 3, RAMP.pcbDeep)
  c.rect(55, 37, 54, 52, '#171316')

  const pattern = MATRIX_PATTERNS[opts.matrixMode]
  const isOk = opts.matrixMode === 'ok'
  for (let r = 0; r < 5; r += 1) {
    for (let col = 0; col < 5; col += 1) {
      const lx = 58 + col * 10
      const ly = 40 + r * 10
      const active = pattern[r][col] === '1'
      // Tiny LED cavity slot
      c.rect(lx, ly, 7, 7, '#261e20')
      if (active) {
        if (isOk) {
          c.rect(lx, ly, 7, 7, '#355c46')
          c.rect(lx + 1, ly + 1, 5, 5, '#6ec48c')
          c.rect(lx + 2, ly + 2, 3, 3, '#c8f7d6')
        } else {
          const on = opts.blinkOn || opts.matrixMode !== 'no'
          c.rect(lx, ly, 7, 7, on ? RAMP.ledMid : RAMP.ledDim)
          c.rect(lx + 1, ly + 1, 5, 5, on ? RAMP.ledBright : RAMP.ledMid)
          if (on) c.rect(lx + 2, ly + 2, 2, 2, RAMP.ledCore)
        }
      } else {
        c.rect(lx + 1, ly + 1, 5, 5, RAMP.ledOff)
      }
    }
  }

  // Gold bottom edge connector pins (narrow teeth between big rings)
  for (let px = 14; px < 150; px += 5) {
    c.rect(px, 102, 3, 14, RAMP.goldDark)
    c.rect(px, 102, 2, 12, RAMP.goldMid)
  }

  // 5 perforated ring pads: 0, 1, 2, 3V, GND
  const rings = [22, 51, 82, 113, 142]
  rings.forEach((rx, idx) => {
    const isP0 = idx === 0 && opts.p0Active
    c.circle(rx, 108, 8.5, isP0 ? RAMP.ledMid : RAMP.goldDark)
    c.circle(rx, 108, 7.2, isP0 ? RAMP.ledBright : RAMP.goldMid)
    c.circle(rx - 1, 107, 4.5, isP0 ? RAMP.ledCore : RAMP.goldLight, 'opaque')
    // Perforated copper hole
    c.circle(rx, 108, 3.6, RAMP.pcbDeep)
  })

  // Soft highlight box outline for active demo focus
  if (opts.highlightPart === 'matrix') {
    c.rect(52, 34, 60, 1, RAMP.goldLight)
    c.rect(52, 91, 60, 1, RAMP.goldLight)
    c.rect(52, 34, 1, 58, RAMP.goldLight)
    c.rect(111, 34, 1, 58, RAMP.goldLight)
  } else if (opts.highlightPart === 'p0') {
    c.circle(22, 108, 10.5, RAMP.ledCore, 'empty')
  } else if (opts.highlightPart === 'usb') {
    c.rect(68, 0, 28, 2, '#9ed9ff')
    c.rect(68, 0, 2, 14, '#9ed9ff')
    c.rect(94, 0, 2, 14, '#9ed9ff')
  }

  c.outlineOutside(RAMP.ink)
  return c.toRleRects()
}

/**
 * Tiny 16x22 hanging cave lantern rendered cleanly at 1x logical pixels.
 */
export function buildLanternRects(frameAlt: boolean): RleRect[] {
  const c = new PixelCanvas(18, 24)
  c.rect(6, 2, 6, 2, RAMP.seloutWarm)
  c.rect(4, 4, 10, 3, RAMP.leatherDark)
  c.rect(5, 4, 8, 1, RAMP.leatherLight)
  c.rect(4, 7, 10, 11, '#5e462a')
  c.rect(5, 8, 8, 9, '#f2bb55')
  c.rect(6, 9, 6, 7, '#fff2c2')
  c.rect(frameAlt ? 8 : 7, 10, 3, 4, RAMP.ivory)
  c.rect(4, 18, 10, 3, RAMP.leatherDark)
  c.rect(5, 19, 8, 1, RAMP.leatherMid)
  c.outlineOutside(RAMP.ink)
  return c.toRleRects()
}
