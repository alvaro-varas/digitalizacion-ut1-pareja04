import { useMemo } from 'react'
import {
  buildMicrobitSpriteRects,
  MICROBIT_SPRITE_H,
  MICROBIT_SPRITE_SCALE,
  MICROBIT_SPRITE_W,
  type MicrobitSpriteMatrixMode,
} from './microbitSprite'

export interface WallMicrobit2DProps {
  left: number
  top: number
  matrixMode: MicrobitSpriteMatrixMode
  blinkOn: boolean
  p0Active?: boolean
  usbPulse?: boolean
  cableLength?: number
  packetText?: string
  packetProgress?: number
  scale?: number
}

/**
 * Native pixel-art BBC micro:bit v2 on its wooden cellar mount.
 * Drawn on a 64x48 logical grid and scaled by an exact integer factor (default 3 ->
 * 192x144) so its pixels match the cat and mouse sprites (~2.8 px per pixel).
 */
export function WallMicrobit2D({
  left,
  top,
  matrixMode,
  blinkOn,
  p0Active = false,
  usbPulse = false,
  cableLength = 350,
  packetText,
  packetProgress = 0,
  scale = MICROBIT_SPRITE_SCALE,
}: WallMicrobit2DProps) {
  const spriteW = MICROBIT_SPRITE_W * scale
  const spriteH = MICROBIT_SPRITE_H * scale
  const cableW = scale * 4
  const cableStripe = scale
  const cableTop = (MICROBIT_SPRITE_H - 5) * scale

  const rects = useMemo(
    () =>
      buildMicrobitSpriteRects({
        matrixMode,
        blinkOn,
        p0Active,
        usbPulse,
      }),
    [matrixMode, blinkOn, p0Active, usbPulse],
  )

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: spriteW,
        height: spriteH,
      }}
    >
      {/* USB cable running down behind the mount to the cellar floor */}
      <div
        style={{
          position: 'absolute',
          left: spriteW / 2 - cableW / 2,
          top: cableTop,
          width: cableW,
          height: cableLength,
          backgroundColor: '#35566a',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: cableStripe,
            height: '100%',
            backgroundColor: '#75a6c2',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: cableStripe,
            height: '100%',
            backgroundColor: '#1b2d38',
          }}
        />
        {packetText && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: Math.round(
                spriteH -
                  cableTop +
                  packetProgress * Math.max(40, cableLength - 90),
              ),
              transform: 'translateX(-50%)',
              padding: '4px 10px',
              backgroundColor: '#1d2f3c',
              border: '4px solid #7cd0ff',
              color: '#b8e8ff',
              fontFamily: 'monospace',
              fontWeight: 700,
              fontSize: 16,
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 0 #141a20',
            }}
          >
            {packetText}
          </div>
        )}
      </div>

      {/* Crisp 64x48 pixel-art micro:bit v2 at integer scale */}
      <svg
        width={spriteW}
        height={spriteH}
        viewBox={`0 0 ${MICROBIT_SPRITE_W} ${MICROBIT_SPRITE_H}`}
        shapeRendering="crispEdges"
        style={{ display: 'block', position: 'relative' }}
      >
        {rects.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
        ))}
      </svg>
    </div>
  )
}
