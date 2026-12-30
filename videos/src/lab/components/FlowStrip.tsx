import { spring, useVideoConfig } from 'remotion'

export interface FlowStripProps {
  frame: number
  enterFrame: number
  titleFont: string
  bodyFont: string
}

const FLOW_NODES = [
  { label: 'micro:bit local', sub: 'OT · cámara', bg: '#497a5e', border: '#241a12' },
  { label: 'ordenador', sub: 'IT · lectura', bg: '#3e667a', border: '#241a12' },
  { label: 'UT3', sub: 'Cloud · histórico', bg: '#7a5a8c', border: '#241a12' },
]

/**
 * Pixel-styled data flow strip shown in the outro below OutroCard:
 * micro:bit local -> ordenador -> UT3.
 */
export function FlowStrip({ frame, enterFrame, titleFont, bodyFont }: FlowStripProps) {
  const { fps } = useVideoConfig()
  const localF = Math.max(0, frame - enterFrame)
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.75 },
  })

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 688,
        transform: `translateX(-50%) translateY(${Math.round((1 - pop) * 18)}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        opacity: Math.min(1, pop * 1.15),
        pointerEvents: 'none',
      }}
    >
      {FLOW_NODES.map((node, idx) => (
        <div key={node.label} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              minWidth: 230,
              padding: '12px 24px',
              backgroundColor: node.bg,
              border: `4px solid ${node.border}`,
              boxShadow: '0 6px 0 rgba(16, 10, 7, 0.78)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: bodyFont,
                fontWeight: 700,
                fontSize: 24,
                color: '#fbf7ee',
                lineHeight: 1.1,
                whiteSpace: 'nowrap',
              }}
            >
              {node.label}
            </div>
            <div
              style={{
                marginTop: 4,
                fontFamily: titleFont,
                fontSize: 11,
                color: '#f2ead8',
                whiteSpace: 'nowrap',
              }}
            >
              {node.sub}
            </div>
          </div>

          {idx < FLOW_NODES.length - 1 && (
            <div
              style={{
                fontFamily: titleFont,
                fontSize: 24,
                color: '#e8c872',
                textShadow: '0 4px 0 #241a12',
              }}
            >
              →
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
