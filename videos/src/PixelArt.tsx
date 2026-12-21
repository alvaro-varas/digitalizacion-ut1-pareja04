import type { FC } from 'react'
import { PALETTE } from './palette'
import type { PixelColorMap } from './pixelSprites'

interface PixelSpriteProps {
  grid: string[]
  colors: PixelColorMap
  x: number
  y: number
  flipX?: boolean
}

/**
 * Renders a pixel-art matrix strictly on integer coordinates inside the 480x270 SVG canvas.
 * Runs of identical horizontal pixels are merged into single rects for crisp edges and fast render.
 */
export const PixelSprite: FC<PixelSpriteProps> = ({ grid, colors, x, y, flipX = false }) => {
  const width = grid[0]?.length ?? 0
  const rects: Array<{ rx: number; ry: number; rw: number; fill: string }> = []

  for (let row = 0; row < grid.length; row += 1) {
    const line = grid[row]
    let col = 0
    while (col < line.length) {
      const ch = line[col]
      const fill = colors[ch]
      if (!fill) {
        col += 1
        continue
      }
      let run = 1
      while (col + run < line.length && line[col + run] === ch) {
        run += 1
      }
      const rx = flipX ? width - col - run : col
      rects.push({ rx, ry: row, rw: run, fill })
      col += run
    }
  }

  return (
    <g transform={`translate(${Math.round(x)}, ${Math.round(y)})`} shapeRendering="crispEdges">
      {rects.map((rect, idx) => (
        <rect key={idx} x={rect.rx} y={rect.ry} width={rect.rw} height={1} fill={rect.fill} />
      ))}
    </g>
  )
}

interface MicrobitNodeProps {
  x: number
  y: number
  alert: boolean
  blinkOn: boolean
}

const OK_MATRIX = [
  '00000',
  '01010',
  '00000',
  '10001',
  '01110',
]

// Mirrors main.ts alert display ("No" cross icon on 5x5 matrix)
const ALERT_MATRIX = [
  '10001',
  '01010',
  '00100',
  '01010',
  '10001',
]

/**
 * Pixel-art BBC micro:bit v2 wall-mounted node with live 5x5 LED matrix and P0 alert indicator.
 */
export const MicrobitNode: FC<MicrobitNodeProps> = ({ x, y, alert, blinkOn }) => {
  const matrix = alert ? ALERT_MATRIX : OK_MATRIX
  const ledColor = alert ? (blinkOn ? PALETTE.alertBright : PALETTE.alertDark) : PALETTE.sageLight
  const ledDim = alert ? '#4c1e19' : '#26382d'

  return (
    <g transform={`translate(${Math.round(x)}, ${Math.round(y)})`} shapeRendering="crispEdges">
      {/* Mounting plate shadow & enclosure */}
      <rect x={-3} y={-2} width={44} height={38} fill={PALETTE.ink} />
      <rect x={-2} y={-3} width={42} height={36} fill={PALETTE.cream} />
      <rect x={-1} y={-2} width={40} height={34} fill={PALETTE.bark} />
      {/* Micro:bit PCB */}
      <rect x={2} y={2} width={34} height={24} fill={PALETTE.pcbBlack} />
      <rect x={3} y={1} width={32} height={1} fill={PALETTE.pcbEdge} />
      {/* Touch logo */}
      <rect x={16} y={3} width={6} height={3} fill={PALETTE.goldPin} />
      <rect x={17} y={4} width={4} height={1} fill={PALETTE.ink} />
      {/* Button A and B */}
      <rect x={5} y={12} width={4} height={4} fill={PALETTE.pcbEdge} />
      <rect x={6} y={13} width={2} height={2} fill={PALETTE.ivory} />
      <rect x={29} y={12} width={4} height={4} fill={PALETTE.pcbEdge} />
      <rect x={30} y={13} width={2} height={2} fill={PALETTE.ivory} />
      {/* 5x5 LED Matrix */}
      <rect x={11} y={7} width={16} height={16} fill="#141418" />
      {matrix.map((row, r) =>
        row.split('').map((cell, c) => (
          <rect
            key={`${r}-${c}`}
            x={12 + c * 3}
            y={8 + r * 3}
            width={2}
            height={2}
            fill={cell === '1' ? ledColor : ledDim}
          />
        )),
      )}
      {/* Edge connector pins */}
      {[3, 7, 11, 15, 19, 23, 27, 31].map((px, i) => (
        <rect
          key={px}
          x={px}
          y={26}
          width={3}
          height={4}
          fill={i === 0 && alert ? PALETTE.alertBright : PALETTE.goldPin}
        />
      ))}
      {/* P0 status LED on enclosure top-right */}
      <rect x={33} y={2} width={4} height={4} fill={PALETTE.ink} />
      <rect
        x={34}
        y={3}
        width={2}
        height={2}
        fill={alert ? (blinkOn ? PALETTE.alertBright : PALETTE.alertGlow) : PALETTE.sageLight}
      />
    </g>
  )
}
