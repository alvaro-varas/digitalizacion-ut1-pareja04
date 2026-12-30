import { interpolate } from 'remotion'

export interface ChapterCue {
  label: string
  startFrame: number
  endFrame: number
  color?: string
}

export interface ChapterStampProps {
  frame: number
  cues: ChapterCue[]
  titleFont: string
}

/**
 * Brief pixel-styled chapter badge displayed cleanly between the bottom stage
 * band and the dialogue bar whenever a major scene begins.
 */
export function ChapterStamp({ frame, cues, titleFont }: ChapterStampProps) {
  const active = cues.find((c) => frame >= c.startFrame && frame <= c.endFrame)
  if (!active) return null

  const local = frame - active.startFrame
  const duration = Math.max(1, active.endFrame - active.startFrame)
  const fadeIn = interpolate(local, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const fadeOut = interpolate(local, [duration - 9, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const opacity = Math.min(fadeIn, fadeOut)
  if (opacity <= 0.02) return null

  const borderColor = active.color ?? '#e8c872'

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        bottom: 226,
        transform: 'translateX(-50%)',
        padding: '9px 21px',
        backgroundColor: '#241a12',
        border: `4px solid ${borderColor}`,
        boxShadow: '0 6px 0 rgba(16, 10, 7, 0.75)',
        fontFamily: titleFont,
        fontSize: 15,
        letterSpacing: 1,
        color: '#fbf7ee',
        whiteSpace: 'nowrap',
        opacity,
        pointerEvents: 'none',
      }}
    >
      {active.label}
    </div>
  )
}
