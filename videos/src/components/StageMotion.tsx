import { Easing, Img, spring, staticFile } from 'remotion'

export interface Waypoint {
  frame: number
  x: number
  y: number
  size?: number
  flipX?: boolean
}

export interface SampledActorState {
  x: number
  y: number
  size: number
  flipX: boolean
  isWalking: boolean
  walkDir: number
}

const CUBIC_IN_OUT = Easing.inOut(Easing.cubic)

function evalWaypointsAt(frame: number, waypoints: Waypoint[]) {
  if (waypoints.length === 0) {
    return { x: 0, y: 0, size: 300, flipX: false }
  }
  const first = waypoints[0]
  if (frame <= first.frame) {
    return { x: first.x, y: first.y, size: first.size ?? 300, flipX: first.flipX ?? false }
  }
  const last = waypoints[waypoints.length - 1]
  if (frame >= last.frame) {
    return { x: last.x, y: last.y, size: last.size ?? 300, flipX: last.flipX ?? false }
  }

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i]
    const b = waypoints[i + 1]
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame)
      const t = CUBIC_IN_OUT((frame - a.frame) / span)
      const sizeA = a.size ?? 300
      const sizeB = b.size ?? sizeA
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        size: sizeA + (sizeB - sizeA) * t,
        flipX: t < 0.5 ? (a.flipX ?? false) : (b.flipX ?? a.flipX ?? false),
      }
    }
  }
  return { x: last.x, y: last.y, size: last.size ?? 300, flipX: last.flipX ?? false }
}

export function sampleWaypoints(frame: number, waypoints: Waypoint[]): SampledActorState {
  const cur = evalWaypointsAt(frame, waypoints)
  const prev = evalWaypointsAt(frame - 1, waypoints)
  const dx = cur.x - prev.x
  const dy = cur.y - prev.y
  const speed = Math.hypot(dx, dy)
  return {
    x: cur.x,
    y: cur.y,
    size: cur.size,
    flipX: cur.flipX,
    isWalking: speed > 0.55,
    walkDir: dx >= 0 ? 1 : -1,
  }
}

export interface PointerCue {
  startFrame: number
  endFrame: number
  x: number
  y: number
  label?: string
  color?: string
}

export interface SampledPointer {
  x: number
  y: number
  label?: string
  color: string
  alpha: number
  pulsePhase: number
}

export function samplePointer(frame: number, cues: PointerCue[]): SampledPointer | null {
  if (cues.length === 0) return null
  const idx = cues.findIndex((c) => frame >= c.startFrame && frame <= c.endFrame)
  if (idx === -1) return null

  const cue = cues[idx]
  const prev = idx > 0 ? cues[idx - 1] : null
  const next = idx < cues.length - 1 ? cues[idx + 1] : null
  const contiguousFromPrev = prev !== null && cue.startFrame - prev.endFrame <= 6
  const contiguousToNext = next !== null && next.startFrame - cue.endFrame <= 6

  const glideFrames = 14
  const localFrame = frame - cue.startFrame
  let px = cue.x
  let py = cue.y

  if (contiguousFromPrev && prev && localFrame < glideFrames) {
    const t = CUBIC_IN_OUT(localFrame / glideFrames)
    px = prev.x + (cue.x - prev.x) * t
    py = prev.y + (cue.y - prev.y) * t
  }

  let alpha = 1
  if (!contiguousFromPrev) {
    alpha = Math.min(alpha, Math.min(1, localFrame / 8))
  }
  if (!contiguousToNext) {
    alpha = Math.min(alpha, Math.min(1, (cue.endFrame - frame) / 8))
  }

  if (alpha <= 0.02) return null

  return {
    x: px,
    y: py,
    label: cue.label,
    color: cue.color ?? '#f7d174',
    alpha: Math.max(0, Math.min(1, alpha)),
    pulsePhase: (localFrame % 36) / 36,
  }
}

export interface PaquitoActorProps {
  frame: number
  x: number
  y: number
  size: number
  flipX?: boolean
  isWalking?: boolean
  isSpeaking?: boolean
  hasMagicHat?: boolean
  pointer?: SampledPointer | null
  fontFamily: string
}

/**
 * Animated Paquito (professor mouse) with breathing, walk hop, speech bob,
 * and an animated wand-to-target reticle pointer that highlights the exact diagram
 * section or scene object being explained.
 */
export function PaquitoActor({
  frame,
  x,
  y,
  size,
  flipX = false,
  isWalking = false,
  isSpeaking = false,
  hasMagicHat = false,
  pointer = null,
  fontFamily,
}: PaquitoActorProps) {
  const breathScaleY = 1 + Math.sin(frame * 0.12) * 0.014
  const walkHop = isWalking ? Math.abs(Math.sin(frame * 0.52)) * 9 : 0
  const speakHop = !isWalking && isSpeaking ? Math.abs(Math.sin(frame * 0.34)) * 3.5 : 0
  const tiltDeg = isWalking
    ? Math.sin(frame * 0.52) * 3.2
    : isSpeaking
      ? Math.sin(frame * 0.22) * 1.8
      : Math.sin(frame * 0.08) * 0.8

  const drawX = Math.round(x)
  const drawY = Math.round(y - walkHop - speakHop)
  const drawSize = Math.round(size)

  // Tip of Paquito's wand in mouse-professor / mouse-hat-magic sprite coordinates
  const wandX = flipX ? drawX + drawSize * 0.9 : drawX + drawSize * 0.1
  const wandY = drawY + drawSize * 0.36

  let labelLeft = 0
  let labelTop = 0
  if (pointer?.label) {
    const preferLeft = pointer.x > 1180
    labelLeft = Math.round(
      Math.max(248, Math.min(1440, preferLeft ? pointer.x - 290 : pointer.x + 28)),
    )
    labelTop = Math.round(Math.max(46, Math.min(782, pointer.y - 24)))
  }

  return (
    <>
      {/* Ground shadow scaling subtly with jump */}
      <div
        style={{
          position: 'absolute',
          left: drawX + Math.round(drawSize * 0.18),
          top: Math.round(y + drawSize * 0.93),
          width: Math.round(drawSize * 0.58),
          height: 20,
          borderRadius: '50%',
          backgroundColor: 'rgba(20,12,8,0.52)',
          transform: `scale(${1 - (walkHop + speakHop) * 0.015})`,
        }}
      />

      {/* Paquito sprite */}
      <Img
        src={staticFile(hasMagicHat ? 'sprites/mouse-hat-magic.png' : 'sprites/mouse-professor.png')}
        style={{
          position: 'absolute',
          left: drawX,
          top: drawY,
          width: drawSize,
          height: drawSize,
          imageRendering: 'pixelated',
          transformOrigin: 'center bottom',
          transform: `${flipX ? 'scaleX(-1) ' : ''}scaleY(${breathScaleY.toFixed(4)}) rotate(${tiltDeg.toFixed(2)}deg)`,
        }}
      />

      {/* Wand pointer beam + target reticle */}
      {pointer && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: pointer.alpha }}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0 }}
          >
            {/* Soft outer guide glow from wand tip to target */}
            <line
              x1={wandX}
              y1={wandY}
              x2={pointer.x}
              y2={pointer.y}
              stroke={pointer.color}
              strokeWidth={7}
              strokeOpacity={0.22}
              strokeLinecap="round"
            />
            {/* Animated dashed laser/chalk beam */}
            <line
              x1={wandX}
              y1={wandY}
              x2={pointer.x}
              y2={pointer.y}
              stroke={pointer.color}
              strokeWidth={3.5}
              strokeDasharray="12 9"
              strokeDashoffset={-frame * 2.4}
              strokeLinecap="round"
            />
            {/* Wand tip spark */}
            <circle cx={wandX} cy={wandY} r={6 + Math.sin(frame * 0.35) * 2} fill="#fff6cc" />

            {/* Expanding ping ripple at target */}
            <circle
              cx={pointer.x}
              cy={pointer.y}
              r={18 + pointer.pulsePhase * 28}
              fill="none"
              stroke={pointer.color}
              strokeWidth={3}
              strokeOpacity={Math.max(0, 0.72 * (1 - pointer.pulsePhase))}
            />
            {/* Target reticle */}
            <circle
              cx={pointer.x}
              cy={pointer.y}
              r={18 + Math.sin(frame * 0.25) * 2}
              fill="rgba(26,18,13,0.22)"
              stroke={pointer.color}
              strokeWidth={4}
            />
            <circle cx={pointer.x} cy={pointer.y} r={5.5} fill="#fbf7ee" stroke="#1a120d" strokeWidth={2} />
            {/* Reticle ticks */}
            {[0, 90, 180, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180
              const r1 = 22
              const r2 = 30
              return (
                <line
                  key={deg}
                  x1={pointer.x + Math.cos(rad) * r1}
                  y1={pointer.y + Math.sin(rad) * r1}
                  x2={pointer.x + Math.cos(rad) * r2}
                  y2={pointer.y + Math.sin(rad) * r2}
                  stroke={pointer.color}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              )
            })}
          </svg>

          {pointer.label && (
            <div
              style={{
                position: 'absolute',
                left: labelLeft,
                top: labelTop,
                padding: '6px 14px',
                backgroundColor: '#1a120d',
                border: `4px solid ${pointer.color}`,
                borderRadius: 6,
                boxShadow: '0 6px 0 rgba(10,8,6,0.7)',
                fontFamily,
                fontWeight: 700,
                fontSize: 19,
                color: '#fbf7ee',
                whiteSpace: 'nowrap',
              }}
            >
              {pointer.label}
            </div>
          )}
        </div>
      )}
    </>
  )
}

export interface JorgitoActorProps {
  frame: number
  fps: number
  x: number
  y: number
  size: number
  flipX?: boolean
  isWalking?: boolean
  isSpeaking?: boolean
  extraTransform?: string
  bubble?: {
    text: string
    color: string
    startFrame: number
    endFrame: number
  } | null
  titleFont: string
}

/**
 * Animated Jorgito (curious cat) with continuous idle breathing, walk hop,
 * speech cadence, and spring-animated expression bubbles ('?' or '!').
 */
export function JorgitoActor({
  frame,
  fps,
  x,
  y,
  size,
  flipX = false,
  isWalking = false,
  isSpeaking = false,
  extraTransform,
  bubble = null,
  titleFont,
}: JorgitoActorProps) {
  const breathScaleY = 1 + Math.sin(frame * 0.11 + 1.2) * 0.015
  const walkHop = isWalking ? Math.abs(Math.sin(frame * 0.56)) * 8 : 0
  const speakHop = !isWalking && isSpeaking ? Math.abs(Math.sin(frame * 0.36)) * 3.5 : 0
  const idleSway = isWalking
    ? Math.sin(frame * 0.56) * 2.8
    : isSpeaking
      ? Math.sin(frame * 0.24) * 1.8
      : Math.sin(frame * 0.07) * 0.8

  const drawX = Math.round(x)
  const drawY = Math.round(y - walkHop - speakHop)
  const drawSize = Math.round(size)

  const showBubble =
    bubble !== null && frame >= bubble.startFrame && frame <= bubble.endFrame
  const bubblePop = showBubble
    ? spring({
        frame: frame - bubble.startFrame,
        fps,
        config: { damping: 12, stiffness: 190, mass: 0.65 },
      })
    : 0

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: drawX + Math.round(drawSize * 0.15),
          top: Math.round(y + drawSize * 0.9),
          width: Math.round(drawSize * 0.72),
          height: 20,
          borderRadius: '50%',
          backgroundColor: 'rgba(20,12,8,0.48)',
          transform: `scale(${1 - (walkHop + speakHop) * 0.015})`,
        }}
      />
      <Img
        src={staticFile('sprites/cat-curious.png')}
        style={{
          position: 'absolute',
          left: drawX,
          top: drawY,
          width: drawSize,
          height: drawSize,
          imageRendering: 'pixelated',
          transformOrigin: 'center bottom',
          transform: `${flipX ? 'scaleX(-1) ' : ''}${extraTransform ? `${extraTransform} ` : ''}scaleY(${breathScaleY.toFixed(4)}) rotate(${idleSway.toFixed(2)}deg)`,
        }}
      />
      {showBubble && bubble && (
        <div
          style={{
            position: 'absolute',
            left: drawX + Math.round(drawSize * 0.36),
            top: drawY - 56,
            width: 62,
            height: 62,
            backgroundColor: '#fbf7ee',
            border: '6px solid #211612',
            borderRadius: 12,
            boxShadow: '0 6px 0 rgba(16,10,7,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: titleFont,
            fontSize: 30,
            color: bubble.color,
            transform: `scale(${bubblePop.toFixed(3)}) translateY(${Math.round(Math.sin(frame * 0.25) * 3)}px)`,
            transformOrigin: 'center bottom',
          }}
        >
          {bubble.text}
        </div>
      )}
    </>
  )
}
