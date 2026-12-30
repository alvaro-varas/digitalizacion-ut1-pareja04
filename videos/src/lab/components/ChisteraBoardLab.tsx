import type { ReactNode } from 'react'
import { interpolate, spring } from 'remotion'

export interface ChisteraBoardLabProps {
  frame: number
  fps: number
  hatPopFrame: number
  boardOpenFrame: number
  hatOriginX: number
  hatOriginY: number
  title: string
  badgeText?: string
  children: ReactNode
}

interface SparkSpec {
  vx: number
  vy: number
  size: number
  color: string
  delay: number
}

const GOLD_SPARKS: SparkSpec[] = [
  { vx: -96, vy: -135, size: 9, color: '#f7e3a3', delay: 0 },
  { vx: -54, vy: -180, size: 6, color: '#e8c872', delay: 0.04 },
  { vx: -12, vy: -204, size: 9, color: '#f7e3a3', delay: 0.02 },
  { vx: 36, vy: -186, size: 6, color: '#e8c872', delay: 0.06 },
  { vx: 84, vy: -144, size: 9, color: '#f7e3a3', delay: 0.01 },
  { vx: -120, vy: -78, size: 6, color: '#e8c872', delay: 0.05 },
  { vx: 114, vy: -84, size: 6, color: '#e8c872', delay: 0.03 },
  { vx: -36, vy: -120, size: 9, color: '#f7e3a3', delay: 0.08 },
  { vx: 42, vy: -114, size: 9, color: '#e8c872', delay: 0.07 },
  { vx: 6, vy: -156, size: 6, color: '#f7e3a3', delay: 0.05 },
]

function snap3(value: number): number {
  return Math.round(value / 3) * 3
}

/**
 * Refined magic top-hat-to-blackboard animation:
 * 1) Vertical clip mask aligned with Paquito's top hat opening so the mini slate
 *    emerges cleanly from inside the hat, then flies along a true parabolic arc
 *    with a burst of 10 pixel-snapped gold sparks.
 * 2) Unfolds into the full wooden slate blackboard (Phase B unchanged).
 */
export function ChisteraBoardLab({
  frame,
  fps,
  hatPopFrame,
  boardOpenFrame,
  hatOriginX,
  hatOriginY,
  title,
  badgeText,
  children,
}: ChisteraBoardLabProps) {
  const showPop = frame >= hatPopFrame && frame < boardOpenFrame
  const isBoardOpen = frame >= boardOpenFrame

  if (!showPop && !isBoardOpen) return null

  const popDuration = Math.max(1, boardOpenFrame - hatPopFrame)
  const popT = Math.max(0, Math.min(1, (frame - hatPopFrame) / popDuration))

  const unfoldProgress = spring({
    frame: Math.max(0, frame - boardOpenFrame),
    fps,
    config: { damping: 16, stiffness: 128, mass: 0.85 },
  })

  const boardW = 1448
  const boardH = 752
  const targetLeft = 236
  const targetTop = 30
  const startCenterX = hatOriginX - 360
  const startCenterY = hatOriginY - 120
  const boardCenterX = targetLeft + boardW / 2
  const boardCenterY = targetTop + boardH / 2

  const currentScale = interpolate(unfoldProgress, [0, 1], [0.22, 1])
  const translateX = interpolate(unfoldProgress, [0, 1], [startCenterX - boardCenterX, 0])
  const translateY = interpolate(unfoldProgress, [0, 1], [startCenterY - boardCenterY, 0])

  // Split Phase A: 0..0.42 vertical rise clipped at hat mouth, 0.42..1 parabolic flight
  const riseSplit = 0.42
  const isRising = popT < riseSplit
  const riseT = Math.min(1, popT / riseSplit)
  const flightT = Math.max(0, (popT - riseSplit) / (1 - riseSplit))

  const riseY = hatOriginY + 72 - riseT * 180
  const arcHeight = 165
  const arcStartX = hatOriginX
  const arcStartY = hatOriginY - 108
  const arcX = arcStartX + (startCenterX - arcStartX) * flightT
  const arcY =
    arcStartY +
    (startCenterY - arcStartY) * flightT -
    4 * arcHeight * flightT * (1 - flightT)

  const miniW = 220
  const miniH = 128
  const clipW = 276
  const clipH = 264
  const clipLeft = snap3(hatOriginX - clipW / 2)
  const clipTop = snap3(hatOriginY - clipH)

  return (
    <>
      {/* Dim cellar gently once blackboard unfolds */}
      {isBoardOpen && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(18, 13, 10, ${Math.min(0.7, unfoldProgress * 0.7)})`,
          }}
        />
      )}

      {/* Phase A: clipped emergence + parabolic flight + pixel sparks */}
      {showPop && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {/* Vertical clip mask whose bottom edge sits flush with the hat mouth */}
          {isRising && (
            <div
              style={{
                position: 'absolute',
                left: clipLeft,
                top: clipTop,
                width: clipW,
                height: clipH,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: Math.round(clipW / 2 - miniW / 2),
                  top: Math.round(riseY - clipTop - miniH / 2),
                  width: miniW,
                  height: miniH,
                  backgroundColor: '#1f2d26',
                  border: '12px solid #6e3d1e',
                  borderRadius: 10,
                  transform: `scale(${(0.52 + riseT * 0.24).toFixed(3)})`,
                  transformOrigin: 'center center',
                  boxShadow: '0 9px 0 rgba(16,10,7,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#f7e6b2',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  fontSize: 20,
                }}
              >
                {title.slice(0, 12)}
              </div>
            </div>
          )}

          {/* Parabolic arc once cleared from the hat mouth */}
          {!isRising && (
            <div
              style={{
                position: 'absolute',
                left: snap3(arcX - miniW / 2),
                top: snap3(arcY - miniH / 2),
                width: miniW,
                height: miniH,
                backgroundColor: '#1f2d26',
                border: '12px solid #6e3d1e',
                borderRadius: 10,
                transform: `rotate(${(-14 + flightT * 14).toFixed(2)}deg) scale(${(0.76 + flightT * 0.24).toFixed(3)})`,
                boxShadow: '0 10px 0 rgba(16,10,7,0.65)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#f7e6b2',
                fontFamily: 'monospace',
                fontWeight: 700,
                fontSize: 20,
              }}
            >
              {title.slice(0, 12)}
            </div>
          )}

          {/* Burst of 10 square gold pixel sparks snapped to the 3px grid */}
          {GOLD_SPARKS.map((sp, idx) => {
            const localT = Math.max(0, Math.min(1, (popT - sp.delay) / (1 - sp.delay)))
            if (localT <= 0) return null
            const sx = snap3(hatOriginX + sp.vx * localT)
            const sy = snap3(hatOriginY + sp.vy * localT + 110 * localT * localT)
            const opacity = Math.max(0, 1 - localT * 0.95)
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: sx - Math.floor(sp.size / 2),
                  top: sy - Math.floor(sp.size / 2),
                  width: sp.size,
                  height: sp.size,
                  backgroundColor: sp.color,
                  boxShadow: '0 0 0 2px #241a12',
                  opacity,
                }}
              />
            )
          })}

          {/* Subtle pixel puff bar right at the hat mouth */}
          {[-27, 0, 27].map((ox, idx) => {
            const pSize = idx === 1 ? 18 : 12
            const px = snap3(hatOriginX + ox * (0.7 + popT * 0.9))
            const py = snap3(hatOriginY - 12 - popT * 24)
            return (
              <div
                key={`puff-${idx}`}
                style={{
                  position: 'absolute',
                  left: px - pSize / 2,
                  top: py - pSize / 2,
                  width: pSize,
                  height: pSize,
                  backgroundColor: '#fbf7ee',
                  opacity: Math.max(0, 0.85 - popT * 1.1),
                }}
              />
            )
          })}
        </div>
      )}

      {/* Phase B: unfolded wooden-framed slate blackboard (unchanged) */}
      {isBoardOpen && (
        <div
          style={{
            position: 'absolute',
            left: targetLeft,
            top: targetTop,
            width: boardW,
            height: boardH,
            transform: `translate(${translateX}px, ${translateY}px) scale(${currentScale})`,
            transformOrigin: 'center center',
            backgroundColor: '#1f2d26',
            border: '20px solid #6e3d1e',
            boxShadow: 'inset 0 0 0 6px #3f2210, inset 0 2px 0 rgba(255,248,220,0.18), 0 18px 0 rgba(16,10,7,0.82)',
            borderRadius: 12,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '18px 34px 12px',
              borderBottom: '3px dashed rgba(242,234,216,0.35)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div
              style={{
                fontFamily: 'inherit',
                fontSize: 22,
                color: '#f7e6b2',
                letterSpacing: 0.4,
              }}
            >
              {title}
            </div>
            {badgeText && (
              <div
                style={{
                  fontFamily: 'sans-serif',
                  fontWeight: 700,
                  fontSize: 22,
                  color: '#d8e3da',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  padding: '6px 16px',
                  borderRadius: 6,
                  border: '2px solid rgba(242,234,216,0.35)',
                  whiteSpace: 'nowrap',
                }}
              >
                {badgeText}
              </div>
            )}
          </div>

          {/* Content */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              padding: '18px 28px 20px',
              gap: 24,
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            {children}
          </div>

          {/* Chalk tray */}
          <div
            style={{
              height: 18,
              backgroundColor: '#8b4e26',
              borderTop: '4px solid #3a1f0e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 48,
            }}
          >
            <div style={{ width: 64, height: 8, backgroundColor: '#fbf7ee', borderRadius: 2 }} />
            <div style={{ width: 42, height: 8, backgroundColor: '#f5d273', borderRadius: 2 }} />
            <div style={{ width: 52, height: 8, backgroundColor: '#ff9685', borderRadius: 2 }} />
          </div>
        </div>
      )}
    </>
  )
}
