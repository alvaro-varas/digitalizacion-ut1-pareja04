import type { ReactNode } from 'react'
import { interpolate, spring } from 'remotion'

export interface ChisteraBoardProps {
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

/**
 * Clean magic top-hat-to-blackboard animation:
 * 1) Mini rolled slate emerges vertically out of Paquito's top hat opening along a parabolic arc with puff & sparkles.
 * 2) Unfolds cleanly into the full wooden slate blackboard framed above the RPG subtitle bar.
 */
export function ChisteraBoard({
  frame,
  fps,
  hatPopFrame,
  boardOpenFrame,
  hatOriginX,
  hatOriginY,
  title,
  badgeText,
  children,
}: ChisteraBoardProps) {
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

  // Arc center point where the pop lands before unfolding into the full board
  const arcX = hatOriginX - popT * 360
  const arcY = hatOriginY - Math.sin(popT * Math.PI) * 240 - popT * 120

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

      {/* Phase A: clipped emergence rising out of the top-hat rim */}
      {showPop && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {/* Vertical clip region right above the hat mouth */}
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0 }}
          >
            {/* Pixel puff clouds at hat opening */}
            {[
              [-28, -14, 22],
              [0, -24, 28],
              [26, -12, 20],
            ].map(([ox, oy, r], idx) => (
              <circle
                key={idx}
                cx={hatOriginX + ox * (0.6 + popT * 1.1)}
                cy={hatOriginY + oy * (0.5 + popT * 1.3)}
                r={r * (1 - popT * 0.6)}
                fill="#fff6dd"
                opacity={Math.max(0, 0.85 - popT * 0.9)}
              />
            ))}
            {/* Golden sparkles trailing the emerging blackboard */}
            {[
              [-65, -70],
              [42, -92],
              [-110, -140],
              [12, -165],
              [-45, -210],
            ].map(([ox, oy], idx) => {
              const sx = hatOriginX + ox * popT * 2.2
              const sy = hatOriginY + oy * popT * 1.8
              const sr = Math.max(4, Math.round((1 - popT * 0.45) * 18))
              return (
                <polygon
                  key={idx}
                  points={`${sx},${sy - sr} ${sx + 5},${sy - 5} ${sx + sr},${sy} ${sx + 5},${sy + 5} ${sx},${sy + sr} ${sx - 5},${sy + 5} ${sx - sr},${sy} ${sx - 5},${sy - 5}`}
                  fill={idx % 2 === 0 ? '#ffe478' : '#fff7cc'}
                  opacity={1 - popT * 0.5}
                />
              )
            })}
          </svg>

          {/* Mini rolled slate board flying along arc from top hat */}
          <div
            style={{
              position: 'absolute',
              left: arcX - 110,
              top: arcY - 64,
              width: 220,
              height: 128,
              backgroundColor: '#1f2d26',
              border: '12px solid #6e3d1e',
              borderRadius: 10,
              transform: `rotate(${-18 + popT * 18}deg) scale(${0.42 + popT * 0.58})`,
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
        </div>
      )}

      {/* Phase B: unfolded wooden-framed slate blackboard */}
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
