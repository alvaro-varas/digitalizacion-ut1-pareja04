import { Easing, Img, staticFile } from 'remotion'

export interface DiagramFocusStep {
  startFrame: number
  endFrame: number
  /** Normalized focus center X inside the SVG (0..1) */
  cx: number
  /** Normalized focus center Y inside the SVG (0..1) */
  cy: number
  /** Zoom factor (1 = full diagram, 1.4..1.9 = zoomed readable detail) */
  zoom: number
  /** Optional normalized highlight box width (0..1) */
  boxW?: number
  /** Optional normalized highlight box height (0..1) */
  boxH?: number
  /** Step label shown on the card pill bar */
  label: string
  /** Optional accent color for the spotlight border */
  color?: string
}

const DIAGRAM_DIMS: Record<string, { w: number; h: number }> = {
  '01-evolucion-proyecto.svg': { w: 1440, h: 500 },
  '02-funcionamiento-general-ut2.svg': { w: 1600, h: 760 },
  '03-arquitectura-it-ot.svg': { w: 1500, h: 650 },
  '04-evolucion-resumida.svg': { w: 1400, h: 430 },
  '05-arquitectura-detallada-ut2.svg': { w: 1800, h: 900 },
  '06-ciclo-programa.svg': { w: 1100, h: 1240 },
  '07-arquitectura-capas-ut3.svg': { w: 1600, h: 680 },
  '08-flujo-telemetria-ut3.svg': { w: 1600, h: 560 },
}

const CUBIC_IN_OUT = Easing.inOut(Easing.cubic)

export interface DiagramCardProps {
  /** Filename inside videos/public/diagrams/, e.g. '03-arquitectura-it-ot.svg' */
  file: string
  caption: string
  sourceLabel: string
  height?: number
  /** Current composition frame to drive pan/zoom focus steps & entrance animation */
  frame?: number
  /** Frame when the card enters for a subtle upward slide/fade */
  enterFrame?: number
  /** Optional guided camera steps inside the SVG diagram */
  focusSteps?: DiagramFocusStep[]
  /** Available horizontal width of the diagram viewport in px (default 1320) */
  viewportWidth?: number
}

/**
 * Displays a real SVG diagram from assets/diagrams/ pinned onto the slate blackboard,
 * with optional smooth pan/zoom camera guidance and a spotlight box over the explained block.
 */
export function DiagramCard({
  file,
  caption,
  sourceLabel,
  height = 470,
  frame,
  enterFrame,
  focusSteps,
  viewportWidth = 1320,
}: DiagramCardProps) {
  const dims = DIAGRAM_DIMS[file] ?? { w: 1600, h: 760 }
  const fitRatio = Math.min(viewportWidth / dims.w, height / dims.h)
  const fittedW = Math.round(dims.w * fitRatio)
  const fittedH = Math.round(dims.h * fitRatio)

  // Card entrance fade & lift
  const enterT =
    frame !== undefined && enterFrame !== undefined
      ? Math.max(0, Math.min(1, (frame - enterFrame) / 14))
      : 1
  const enterEased = CUBIC_IN_OUT(enterT)

  // Active focus step & smooth camera interpolation
  let cx = 0.5
  let cy = 0.5
  let zoom = 1
  let activeIdx = -1
  let activeStep: DiagramFocusStep | null = null

  if (frame !== undefined && focusSteps && focusSteps.length > 0) {
    activeIdx = focusSteps.findIndex((s) => frame >= s.startFrame && frame <= s.endFrame)
    if (activeIdx === -1) {
      activeIdx = frame < focusSteps[0].startFrame ? 0 : focusSteps.length - 1
    }
    activeStep = focusSteps[activeIdx]
    const prevStep = activeIdx > 0 ? focusSteps[activeIdx - 1] : null
    const localF = frame - activeStep.startFrame
    const glide = 16

    if (prevStep && localF >= 0 && localF < glide) {
      const t = CUBIC_IN_OUT(localF / glide)
      cx = prevStep.cx + (activeStep.cx - prevStep.cx) * t
      cy = prevStep.cy + (activeStep.cy - prevStep.cy) * t
      zoom = prevStep.zoom + (activeStep.zoom - prevStep.zoom) * t
    } else {
      cx = activeStep.cx
      cy = activeStep.cy
      zoom = activeStep.zoom
    }
  }

  // Clamp translation percentages so zooming never reveals empty margins outside the SVG
  const maxShiftPct = zoom > 1 ? ((zoom - 1) / (2 * zoom)) * 100 : 0
  const rawTx = (0.5 - cx) * 100
  const rawTy = (0.5 - cy) * 100
  const txPct = Math.max(-maxShiftPct, Math.min(maxShiftPct, rawTx))
  const tyPct = Math.max(-maxShiftPct, Math.min(maxShiftPct, rawTy))

  const accent = activeStep?.color ?? '#c74336'
  const showSpotlight =
    activeStep !== null &&
    zoom > 1.06 &&
    activeStep.boxW !== undefined &&
    activeStep.boxH !== undefined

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
        opacity: enterEased,
        transform: `translateY(${Math.round((1 - enterEased) * 14)}px)`,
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {activeStep && (
            <div
              style={{
                fontFamily: 'sans-serif',
                fontWeight: 700,
                fontSize: 15,
                color: '#fbf7ee',
                backgroundColor: accent,
                padding: '2px 10px',
                borderRadius: 4,
                border: '2px solid #241a12',
                whiteSpace: 'nowrap',
              }}
            >
              {activeStep.label}
            </div>
          )}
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
          position: 'relative',
          borderRadius: 6,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: fittedW,
            height: fittedH,
            transformOrigin: '50% 50%',
            transform: `scale(${zoom.toFixed(4)}) translate(${txPct.toFixed(3)}%, ${tyPct.toFixed(3)}%)`,
          }}
        >
          <Img
            src={staticFile(`diagrams/${file}`)}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          />

          {showSpotlight && activeStep && activeStep.boxW && activeStep.boxH && (
            <div
              style={{
                position: 'absolute',
                left: `${(activeStep.cx - activeStep.boxW / 2) * 100}%`,
                top: `${(activeStep.cy - activeStep.boxH / 2) * 100}%`,
                width: `${activeStep.boxW * 100}%`,
                height: `${activeStep.boxH * 100}%`,
                border: `4px solid ${accent}`,
                borderRadius: 10,
                boxShadow: `0 0 0 9999px rgba(26,18,13,0.16), 0 0 22px ${accent}`,
                pointerEvents: 'none',
              }}
            />
          )}
        </div>
      </div>

      {/* Step progress indicator pills when focusSteps are provided */}
      {focusSteps && focusSteps.length > 1 && frame !== undefined && (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {focusSteps.map((step, i) => {
            const isCurrent = i === activeIdx
            const progress = isCurrent
              ? Math.max(0, Math.min(1, (frame - step.startFrame) / Math.max(1, step.endFrame - step.startFrame)))
              : frame > step.endFrame
                ? 1
                : 0
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 7,
                  backgroundColor: '#e4d8c1',
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: isCurrent ? `1px solid ${step.color ?? '#c74336'}` : '1px solid #cbbba1',
                }}
              >
                <div
                  style={{
                    width: `${Math.round(progress * 100)}%`,
                    height: '100%',
                    backgroundColor: step.color ?? '#c74336',
                  }}
                />
              </div>
            )
          })}
        </div>
      )}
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
  /** Current composition frame for slide-in entrance */
  frame?: number
  /** Frame when card enters */
  enterFrame?: number
  /** 0-based index of the currently narrated line to highlight */
  activeLineIndex?: number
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
  frame,
  enterFrame,
  activeLineIndex,
}: ReadmeExcerptCardProps) {
  const isCode = variant === 'code'
  const enterT =
    frame !== undefined && enterFrame !== undefined
      ? Math.max(0, Math.min(1, (frame - enterFrame) / 12))
      : 1
  const eased = CUBIC_IN_OUT(enterT)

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
        opacity: eased,
        transform: `translateY(${Math.round((1 - eased) * 10)}px)`,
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
        {lines.map((line, i) => {
          const isHighlighted = activeLineIndex === i
          const highlightColor = line.accent ?? (isCode ? '#7cd0ff' : '#b23a2e')
          return (
            <div
              key={i}
              style={{
                fontFamily: isCode ? monoFamily : fontFamily,
                fontWeight: isCode ? 700 : 600,
                fontSize: isCode ? 18 : 21,
                lineHeight: 1.28,
                color: line.accent ?? (isCode ? '#e6eef5' : '#2a1f16'),
                padding: isHighlighted ? '4px 10px' : '1px 4px',
                borderRadius: 5,
                borderLeft: isHighlighted ? `5px solid ${highlightColor}` : '5px solid transparent',
                backgroundColor: isHighlighted
                  ? isCode
                    ? 'rgba(124,208,255,0.14)'
                    : 'rgba(178,58,46,0.1)'
                  : 'transparent',
                transform: isHighlighted ? 'translateX(4px)' : 'none',
              }}
            >
              {line.label && (
                <strong style={{ color: isCode ? '#f7d174' : '#8b4513' }}>{line.label}: </strong>
              )}
              <span>{line.text}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
