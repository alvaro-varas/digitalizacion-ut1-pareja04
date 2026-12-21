import { Img, staticFile } from 'remotion'

export interface DiagramCardProps {
  /** Filename inside videos/public/diagrams/, e.g. '03-arquitectura-it-ot.svg' */
  file: string
  caption: string
  sourceLabel: string
  height?: number
}

/**
 * Displays a real SVG diagram from assets/diagrams/ pinned onto the slate blackboard.
 */
export function DiagramCard({ file, caption, sourceLabel, height = 470 }: DiagramCardProps) {
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: '#fbf7ee',
        border: '5px solid #3a2a1c',
        borderRadius: 10,
        boxShadow: '0 8px 0 rgba(12,18,15,0.55)',
        padding: '12px 16px 10px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        position: 'relative',
      }}
    >
      {/* Decorative red pushpins */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          top: -9,
          width: 18,
          height: 18,
          borderRadius: '50%',
          backgroundColor: '#c74336',
          border: '3px solid #241a12',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 16,
          top: -9,
          width: 18,
          height: 18,
          borderRadius: '50%',
          backgroundColor: '#c74336',
          border: '3px solid #241a12',
        }}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          borderBottom: '2px solid #d9cbb3',
          paddingBottom: 6,
        }}
      >
        <div
          style={{
            fontFamily: 'sans-serif',
            fontWeight: 700,
            fontSize: 20,
            color: '#241a12',
          }}
        >
          {caption}
        </div>
        <div
          style={{
            fontFamily: 'monospace',
            fontWeight: 700,
            fontSize: 15,
            color: '#6e5844',
            backgroundColor: '#f2ead8',
            padding: '2px 8px',
            borderRadius: 4,
            border: '1px solid #cbbba1',
            whiteSpace: 'nowrap',
          }}
        >
          {sourceLabel}
        </div>
      </div>

      <div
        style={{
          width: '100%',
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          backgroundColor: '#fbf7ee',
        }}
      >
        <Img
          src={staticFile(`diagrams/${file}`)}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
          }}
        />
      </div>
    </div>
  )
}

export interface ReadmeExcerptCardProps {
  sourcePath: string
  heading: string
  lines: Array<{ label?: string; text: string; accent?: string }>
  variant?: 'paper' | 'code'
  fontFamily: string
  monoFamily: string
  width?: number | string
}

/**
 * Verbatim repository README or source code excerpt card pinned to the blackboard.
 */
export function ReadmeExcerptCard({
  sourcePath,
  heading,
  lines,
  variant = 'paper',
  fontFamily,
  monoFamily,
  width = '100%',
}: ReadmeExcerptCardProps) {
  const isCode = variant === 'code'
  return (
    <div
      style={{
        width,
        backgroundColor: isCode ? '#151c24' : '#f2ead8',
        border: `4px solid ${isCode ? '#497394' : '#5e4630'}`,
        borderRadius: 8,
        padding: '12px 16px',
        boxShadow: '0 6px 0 rgba(10,14,12,0.5)',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          borderBottom: `2px solid ${isCode ? '#2b3b4c' : '#cfc0a6'}`,
          paddingBottom: 6,
        }}
      >
        <span
          style={{
            fontFamily,
            fontWeight: 700,
            fontSize: 21,
            color: isCode ? '#8fd0ff' : '#241a12',
          }}
        >
          {heading}
        </span>
        <span
          style={{
            fontFamily: monoFamily,
            fontWeight: 700,
            fontSize: 15,
            color: isCode ? '#93a6b8' : '#735d47',
          }}
        >
          {sourcePath}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily: isCode ? monoFamily : fontFamily,
              fontWeight: isCode ? 700 : 600,
              fontSize: isCode ? 18 : 21,
              lineHeight: 1.28,
              color: line.accent ?? (isCode ? '#e6eef5' : '#2a1f16'),
            }}
          >
            {line.label && (
              <strong style={{ color: isCode ? '#f7d174' : '#8b4513' }}>{line.label}: </strong>
            )}
            <span>{line.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
