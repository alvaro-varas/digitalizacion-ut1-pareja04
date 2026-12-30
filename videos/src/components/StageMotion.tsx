import { Easing, Img, spring, staticFile } from 'remotion'
import {
  JORGITO_SPRITE_SHEETS,
  PAQUITO_POINT_FRAMES,
  PAQUITO_SPRITE_SHEETS,
  type JorgitoSpriteState,
  type PaquitoSpriteState,
  type SpriteSheetMeta,
} from './spriteSheets'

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
  targetX: number
  targetY: number
  label?: string
  color: string
  alpha: number
  pulsePhase: number
  entryProgress: number
}

export function samplePointer(
  frame: number,
  cues: PointerCue[],
  wandTip?: { x: number; y: number } | null,
): SampledPointer | null {
  if (cues.length === 0) return null
  const idx = cues.findIndex((c) => frame >= c.startFrame && frame <= c.endFrame)
  if (idx === -1) return null

  const cue = cues[idx]
  const prev = idx > 0 ? cues[idx - 1] : null
  const next = idx < cues.length - 1 ? cues[idx + 1] : null
  const contiguousFromPrev = prev !== null && cue.startFrame - prev.endFrame <= 6
  const contiguousToNext = next !== null && next.startFrame - cue.endFrame <= 6

  const glideFrames = 14
  const entryFrames = 18
  const localFrame = frame - cue.startFrame
  let entryProgress = 1
  let px = cue.x
  let py = cue.y
  let targetX = cue.x
  let targetY = cue.y

  if (contiguousFromPrev && prev && localFrame < glideFrames) {
    const t = CUBIC_IN_OUT(localFrame / glideFrames)
    px = prev.x + (cue.x - prev.x) * t
    py = prev.y + (cue.y - prev.y) * t
    targetX = px
    targetY = py
  } else if (!contiguousFromPrev && wandTip && localFrame < entryFrames) {
    entryProgress = CUBIC_IN_OUT(localFrame / entryFrames)
    px = wandTip.x + (cue.x - wandTip.x) * entryProgress
    py = wandTip.y + (cue.y - wandTip.y) * entryProgress
  }

  let alpha = 1
  if (!contiguousFromPrev && !wandTip) {
    alpha = Math.min(alpha, Math.min(1, localFrame / 8))
  }
  if (!contiguousToNext) {
    alpha = Math.min(alpha, Math.min(1, (cue.endFrame - frame) / 8))
  }

  if (alpha <= 0.02) return null

  const pulsePhase =
    !contiguousFromPrev && wandTip
      ? (Math.max(0, localFrame - entryFrames) % 36) / 36
      : (localFrame % 36) / 36

  return {
    x: px,
    y: py,
    targetX,
    targetY,
    label: cue.label,
    color: cue.color ?? '#f7d174',
    alpha: Math.max(0, Math.min(1, alpha)),
    pulsePhase,
    entryProgress,
  }
}

export interface PaquitoWandTipResult {
  frameIndex: number
  x: number
  y: number
}

/**
 * Selects the directional frame in paquito-point.png matching the target
 * elevation and returns the exact world-space pixel of the rotated wand tip.
 */
export function getPaquitoWandTip({
  x,
  y,
  size,
  flipX = false,
  pointTarget = null,
}: {
  x: number
  y: number
  size: number
  flipX?: boolean
  pointTarget?: { x: number; y: number } | null
}): PaquitoWandTipResult {
  let frameIndex = 4
  if (pointTarget) {
    const shoulderX = x + size * (flipX ? 1 - 43 / 116 : 43 / 116)
    const shoulderY = y + size * (66 / 116)
    const awayDx = Math.max(20, flipX ? pointTarget.x - shoulderX : shoulderX - pointTarget.x)
    const upDy = shoulderY - pointTarget.y
    const elevDeg = (Math.atan2(upDy, awayDx) * 180) / Math.PI
    const t = Math.max(0, Math.min(1, (58 - elevDeg) / (58 - 4)))
    frameIndex = Math.round(t * (PAQUITO_POINT_FRAMES.length - 1))
  }

  const spec = PAQUITO_POINT_FRAMES[frameIndex]
  return {
    frameIndex,
    x: Math.round(x + size * (flipX ? 1 - spec.wandTipNorm.x : spec.wandTipNorm.x)),
    y: Math.round(y + size * spec.wandTipNorm.y),
  }
}

export interface AnimatedSpriteProps {
  frame: number
  fps?: number
  character: 'jorgito' | 'paquito'
  state: JorgitoSpriteState | PaquitoSpriteState
  x: number
  y: number
  size: number
  flipX?: boolean
  extraTransform?: string
  stateStartFrame?: number
  speakProgress?: number
  pointTarget?: { x: number; y: number } | null
}

/**
 * Renders a single crisp frame from a horizontal pixel-art sprite sheet.
 */
export function AnimatedSprite({
  frame,
  fps = 30,
  character,
  state,
  x,
  y,
  size,
  flipX = false,
  extraTransform,
  stateStartFrame = 0,
  speakProgress,
  pointTarget = null,
}: AnimatedSpriteProps) {
  const sheet: SpriteSheetMeta =
    character === 'jorgito'
      ? (JORGITO_SPRITE_SHEETS[state as JorgitoSpriteState] ?? JORGITO_SPRITE_SHEETS.idle)
      : (PAQUITO_SPRITE_SHEETS[state as PaquitoSpriteState] ?? PAQUITO_SPRITE_SHEETS.idle)

  let frameIndex = 0
  if (character === 'paquito' && state === 'point') {
    frameIndex = getPaquitoWandTip({
      x,
      y,
      size,
      flipX,
      pointTarget,
    }).frameIndex
  } else if (state === 'speak' && speakProgress !== undefined) {
    frameIndex = Math.min(sheet.frames - 1, Math.max(0, Math.floor(speakProgress * sheet.frames)))
  } else {
    const localFrame = Math.max(0, frame - stateStartFrame)
    const rawIdx = Math.floor((localFrame * sheet.fps) / Math.max(1, fps))
    frameIndex = sheet.loop === false ? Math.min(sheet.frames - 1, rawIdx) : rawIdx % sheet.frames
  }

  const drawX = Math.round(x)
  const drawY = Math.round(y)
  const drawSize = Math.round(size)
  const transformParts = [flipX ? 'scaleX(-1)' : '', extraTransform ?? ''].filter(Boolean)

  return (
    <div
      style={{
        position: 'absolute',
        left: drawX,
        top: drawY,
        width: drawSize,
        height: drawSize,
        overflow: 'hidden',
        transformOrigin: 'center bottom',
        transform: transformParts.length > 0 ? transformParts.join(' ') : undefined,
      }}
    >
      <Img
        src={staticFile(sheet.src)}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: drawSize * sheet.frames,
          height: drawSize,
          maxWidth: 'none',
          imageRendering: 'pixelated',
          transform: `translateX(${-frameIndex * drawSize}px)`,
        }}
      />
    </div>
  )
}

export interface PaquitoActorProps {
  frame: number
  fps?: number
  x: number
  y: number
  size: number
  flipX?: boolean
  isWalking?: boolean
  isSpeaking?: boolean
  hasMagicHat?: boolean
  isPushingDoor?: boolean
  isThinking?: boolean
  isWaving?: boolean
  state?: PaquitoSpriteState
  stateStartFrame?: number
  pointer?: SampledPointer | null
  fontFamily: string
}

/**
 * Animated Paquito (professor mouse) powered by pixel-art sprite sheets,
 * state machine selection, and directional wand-to-target beam sync.
 */
export function PaquitoActor({
  frame,
  fps = 30,
  x,
  y,
  size,
  flipX = false,
  isWalking = false,
  isSpeaking = false,
  hasMagicHat = false,
  isPushingDoor = false,
  isThinking = false,
  isWaving = false,
  state,
  stateStartFrame,
  pointer = null,
  fontFamily,
}: PaquitoActorProps) {
  let resolvedState: PaquitoSpriteState = 'idle'
  if (state) {
    resolvedState = state
  } else if (hasMagicHat) {
    resolvedState = 'hat-pop'
  } else if (isPushingDoor) {
    resolvedState = 'push-door'
  } else if (isWalking) {
    resolvedState = 'walk'
  } else if (pointer && pointer.alpha > 0.2) {
    resolvedState = 'point'
  } else if (isSpeaking) {
    resolvedState = 'speak'
  } else if (isWaving) {
    resolvedState = 'wave'
  } else if (isThinking) {
    resolvedState = 'think'
  }

  const drawX = Math.round(x)
  const drawY = Math.round(y)
  const drawSize = Math.round(size)

  const pointTarget = pointer ? { x: pointer.targetX, y: pointer.targetY } : null
  const wand = getPaquitoWandTip({
    x: drawX,
    y: drawY,
    size: drawSize,
    flipX,
    pointTarget: resolvedState === 'point' ? pointTarget : null,
  })
  const wandX = wand.x
  const wandY = wand.y

  const shadowScale = 1 - (isWalking ? Math.abs(Math.sin(frame * 0.52)) * 0.08 : 0)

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
      {/* Ground shadow scaling subtly while walking */}
      <div
        style={{
          position: 'absolute',
          left: drawX + Math.round(drawSize * 0.18),
          top: Math.round(y + drawSize * 0.93),
          width: Math.round(drawSize * 0.58),
          height: 20,
          borderRadius: '50%',
          backgroundColor: 'rgba(20,12,8,0.52)',
          transform: `scale(${shadowScale.toFixed(3)})`,
        }}
      />

      <AnimatedSprite
        frame={frame}
        fps={fps}
        character="paquito"
        state={resolvedState}
        x={drawX}
        y={drawY}
        size={drawSize}
        flipX={flipX}
        stateStartFrame={stateStartFrame}
        pointTarget={pointTarget}
      />

      {/* Wand pointer beam + target reticle */}
      {pointer && (() => {
        const ep = pointer.entryProgress
        const labelOpacity = ep <= 0.6 ? 0 : Math.min(1, (ep - 0.6) / 0.4)
        return (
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

              {/* Expanding ping ripple at target (only once entry completes) */}
              {ep >= 1 && (
                <circle
                  cx={pointer.x}
                  cy={pointer.y}
                  r={18 + pointer.pulsePhase * 28}
                  fill="none"
                  stroke={pointer.color}
                  strokeWidth={3}
                  strokeOpacity={Math.max(0, 0.72 * (1 - pointer.pulsePhase))}
                />
              )}
              {/* Target reticle scaled by entryProgress */}
              {ep > 0.01 && (
                <>
                  <circle
                    cx={pointer.x}
                    cy={pointer.y}
                    r={(18 + Math.sin(frame * 0.25) * 2) * ep}
                    fill="rgba(26,18,13,0.22)"
                    stroke={pointer.color}
                    strokeWidth={4 * ep}
                  />
                  <circle
                    cx={pointer.x}
                    cy={pointer.y}
                    r={5.5 * ep}
                    fill="#fbf7ee"
                    stroke="#1a120d"
                    strokeWidth={2 * ep}
                  />
                  {/* Reticle ticks */}
                  {[0, 90, 180, 270].map((deg) => {
                    const rad = (deg * Math.PI) / 180
                    const r1 = 22 * ep
                    const r2 = 30 * ep
                    return (
                      <line
                        key={deg}
                        x1={pointer.x + Math.cos(rad) * r1}
                        y1={pointer.y + Math.sin(rad) * r1}
                        x2={pointer.x + Math.cos(rad) * r2}
                        y2={pointer.y + Math.sin(rad) * r2}
                        stroke={pointer.color}
                        strokeWidth={3.5 * ep}
                        strokeLinecap="round"
                      />
                    )
                  })}
                </>
              )}
            </svg>

            {pointer.label && labelOpacity > 0.01 && (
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
                  opacity: labelOpacity,
                }}
              >
                {pointer.label}
              </div>
            )}
          </div>
        )
      })()}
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
  isPushingDoor?: boolean
  isCurious?: boolean
  isHappy?: boolean
  state?: JorgitoSpriteState
  stateStartFrame?: number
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
 * Animated Jorgito (curious cat) powered by pixel-art sprite sheets,
 * state machine selection, and spring-animated expression bubbles ('?' or '!').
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
  isPushingDoor = false,
  isCurious = false,
  isHappy = false,
  state,
  stateStartFrame,
  extraTransform,
  bubble = null,
  titleFont,
}: JorgitoActorProps) {
  const drawX = Math.round(x)
  const drawY = Math.round(y)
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

  let resolvedState: JorgitoSpriteState = 'idle'
  let resolvedStartFrame = stateStartFrame ?? 0
  if (state) {
    resolvedState = state
  } else if (isPushingDoor) {
    resolvedState = 'push-door'
  } else if (isWalking) {
    resolvedState = 'walk'
  } else if (showBubble && bubble?.text === '!') {
    resolvedState = 'surprise'
    resolvedStartFrame = stateStartFrame ?? bubble.startFrame
  } else if (isSpeaking) {
    resolvedState = 'speak'
  } else if ((showBubble && bubble?.text === '?') || isCurious) {
    resolvedState = 'curious'
  } else if (isHappy) {
    resolvedState = 'happy'
  }

  const shadowScale = 1 - (isWalking ? Math.abs(Math.sin(frame * 0.56)) * 0.08 : 0)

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
          transform: `scale(${shadowScale.toFixed(3)})`,
        }}
      />
      <AnimatedSprite
        frame={frame}
        fps={fps}
        character="jorgito"
        state={resolvedState}
        x={drawX}
        y={drawY}
        size={drawSize}
        flipX={flipX}
        extraTransform={extraTransform}
        stateStartFrame={resolvedStartFrame}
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
