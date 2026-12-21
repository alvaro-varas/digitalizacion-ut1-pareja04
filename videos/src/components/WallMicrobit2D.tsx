import { useMemo } from 'react'
import { buildMicrobitBoardRects, type MicrobitBoardOptions } from '../spritesV2'

export interface WallMicrobit2DProps {
  left: number
  top: number
  matrixMode: MicrobitBoardOptions['matrixMode']
  blinkOn: boolean
  p0Active?: boolean
  usbPulse?: boolean
  cableLength?: number
  packetText?: string
  packetProgress?: number
}

/**
 * Detailed 2D pixel-art BBC micro:bit v2 mounted on the cellar wall bracket.
 * Uses the exact 164x126 pixel matrix (buttons A/B, touch logo, mic LED, 5x5 matrix, gold edge connector).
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
}: WallMicrobit2DProps) {
  const rects = useMemo(
    () =>
      buildMicrobitBoardRects({
        matrixMode,
        blinkOn,
        p0Active,
        usbPulse,
        highlightPart: 'none',
      }),
    [matrixMode, blinkOn, p0Active, usbPulse],
  )

  const width = 236
  const height = 182
  const bracketPad = 14

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: width + bracketPad * 2,
        height: height + bracketPad * 2,
      }}
    >
      {/* Cable running down behind bracket to wooden cellar floor */}
      <div
        style={{
          position: 'absolute',
          left: (width + bracketPad * 2) / 2 - 7,
          top: height + bracketPad * 2 - 8,
          width: 14,
          height: cableLength,
          backgroundColor: '#35566a',
          borderLeft: '3px solid #75a6c2',
          borderRight: '3px solid #1b2d38',
        }}
      >
        {packetText && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: Math.round(packetProgress * Math.max(40, cableLength - 90)),
              transform: 'translateX(-50%)',
              padding: '4px 10px',
              backgroundColor: '#1d2f3c',
              border: '3px solid #7cd0ff',
              borderRadius: 6,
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

      {/* Wooden & parchment wall mount bracket with 4 corner screws */}
      <div
        style={{
          position: 'relative',
          width: width + bracketPad * 2,
          height: height + bracketPad * 2,
          backgroundColor: '#4c3220',
          border: '6px solid #211612',
          boxShadow: 'inset 0 0 0 4px #754f34, 0 10px 0 rgba(18,11,8,0.6)',
          borderRadius: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {[
          { left: 8, top: 8 },
          { right: 8, top: 8 },
          { left: 8, bottom: 8 },
          { right: 8, bottom: 8 },
        ].map((pos, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: '#b9bec7',
              border: '2px solid #211612',
              ...pos,
            }}
          />
        ))}

        {/* Crisp 2D pixel-art micro:bit v2 SVG */}
        <svg
          width={width}
          height={height}
          viewBox="0 0 164 126"
          shapeRendering="crispEdges"
          style={{ display: 'block' }}
        >
          {rects.map((r, i) => (
            <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
          ))}
        </svg>

        {/* P0 alert LED on mount edge */}
        <div
          style={{
            position: 'absolute',
            right: -12,
            top: 22,
            width: 18,
            height: 18,
            borderRadius: '50%',
            backgroundColor: p0Active ? (blinkOn ? '#ff644f' : '#c9382a') : '#4d6f5a',
            border: '3px solid #211612',
            boxShadow: p0Active && blinkOn ? '0 0 18px 6px rgba(255,95,70,0.65)' : 'none',
          }}
        />
      </div>
    </div>
  )
}
