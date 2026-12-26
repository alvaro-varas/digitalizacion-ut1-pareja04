import { Img, spring, staticFile, useVideoConfig } from 'remotion'

export interface DialogueBarProps {
  speaker: 'JORGITO' | 'PAQUITO'
  text: string
  blinkOn: boolean
  titleFont: string
  bodyFont: string
  frame?: number
}

export function DialogueBar({ speaker, text, blinkOn, titleFont, bodyFont, frame }: DialogueBarProps) {
  const speakerBg = speaker === 'JORGITO' ? '#9e4c1e' : '#355c46'
  const fontSize = text.length > 140 ? 32 : text.length > 110 ? 35 : text.length > 90 ? 38 : 40
  const arrowBob = frame !== undefined ? Math.round(Math.sin(frame * 0.25) * 4) : 0
  const showArrow = frame !== undefined ? true : blinkOn

  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        bottom: 36,
        height: 178,
        backgroundColor: '#f2ead8',
        border: '10px solid #3a2a1c',
        boxShadow: 'inset 0 0 0 4px #c7b497, 0 10px 0 #1d140e',
        borderRadius: 6,
        display: 'flex',
        alignItems: 'center',
        padding: '22px 48px 16px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 32,
          top: -36,
          padding: '10px 28px',
          backgroundColor: speakerBg,
          border: '6px solid #211612',
          boxShadow: '0 4px 0 rgba(16,10,7,0.45)',
          fontFamily: titleFont,
          fontSize: 18,
          color: '#fbf7ee',
          letterSpacing: 1,
        }}
      >
        {speaker}
      </div>
      <div
        style={{
          flex: 1,
          minWidth: 0,
          fontFamily: bodyFont,
          fontWeight: 700,
          fontSize,
          lineHeight: 1.22,
          color: '#211612',
        }}
      >
        {text}
      </div>
      {showArrow && (
        <div
          style={{
            position: 'absolute',
            right: 28,
            bottom: 22 - arrowBob,
            width: 0,
            height: 0,
            borderLeft: '14px solid transparent',
            borderRight: '14px solid transparent',
            borderTop: '18px solid #8b4513',
          }}
        />
      )}
    </div>
  )
}

export interface TempHudBadgeProps {
  tempLabel: string
  isAlert: boolean
  blinkOn: boolean
  titleFont: string
  bodyFont: string
  subLabel?: string
  frame?: number
  /** 0..1 fill ratio for the mercury column inside the thermometer */
  tempRatio?: number
}

export function TempHudBadge({
  tempLabel,
  isAlert,
  blinkOn,
  titleFont,
  bodyFont,
  subLabel,
  frame,
  tempRatio,
}: TempHudBadgeProps) {
  const pulse = frame !== undefined ? 0.5 + 0.5 * Math.sin(frame * 0.28) : blinkOn ? 1 : 0.2
  const shakeX = isAlert && frame !== undefined ? Math.round(Math.sin(frame * 1.4) * 2.5) : 0
  const fillPct = Math.round(
    (tempRatio ?? (isAlert ? 0.92 : 0.52)) * 100,
  )

  return (
    <div
      style={{
        position: 'absolute',
        right: 54 - shakeX,
        top: 44,
        width: 440,
        backgroundColor: '#f2ead8',
        border: `8px solid ${isAlert ? '#b23a2e' : '#355c46'}`,
        boxShadow: isAlert
          ? `0 8px 0 #211612, 0 0 ${Math.round(14 + pulse * 14)}px rgba(224,90,71,0.55)`
          : '0 8px 0 #211612',
      }}
    >
      <div
        style={{
          backgroundColor: isAlert ? (pulse > 0.5 ? '#e05a47' : '#b23a2e') : '#497a5e',
          color: '#fbf7ee',
          padding: '8px 16px',
          textAlign: 'center',
          fontFamily: titleFont,
          fontSize: 18,
          letterSpacing: 1,
        }}
      >
        {subLabel ?? (isAlert ? 'ALERTA > 12 °C' : 'TEMP. CÁMARA')}
      </div>
      <div
        style={{
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          fontFamily: bodyFont,
          fontWeight: 700,
          fontSize: 54,
          color: isAlert ? '#b23a2e' : '#211612',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 24,
            height: 54,
            borderRadius: 12,
            backgroundColor: '#dfd3bc',
            border: '4px solid #211612',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: `${fillPct}%`,
              backgroundColor: isAlert ? '#e05a47' : '#497a5e',
            }}
          />
        </div>
        <span>{tempLabel}</span>
      </div>
    </div>
  )
}

const DUST_MOTES = [
  { x: 430, y: 190, r: 3, speed: 0.04, phase: 0.2 },
  { x: 510, y: 245, r: 2.5, speed: 0.055, phase: 1.5 },
  { x: 585, y: 215, r: 3.5, speed: 0.035, phase: 2.8 },
  { x: 645, y: 295, r: 2.5, speed: 0.048, phase: 4.1 },
  { x: 470, y: 335, r: 3, speed: 0.042, phase: 5.0 },
  { x: 545, y: 360, r: 2, speed: 0.06, phase: 0.9 },
  { x: 615, y: 185, r: 2.5, speed: 0.045, phase: 3.4 },
  { x: 495, y: 280, r: 3, speed: 0.05, phase: 2.1 },
]

export function CellarBackdrop({
  blinkOn,
  redWash = false,
  frame,
}: {
  blinkOn: boolean
  redWash?: boolean
  frame?: number
}) {
  const lanternOpacity =
    frame !== undefined ? 0.8 + Math.sin(frame * 0.09) * 0.16 : blinkOn ? 0.95 : 0.72
  const alertAlpha =
    frame !== undefined ? 0.07 + (0.5 + 0.5 * Math.sin(frame * 0.28)) * 0.1 : 0.12

  return (
    <>
      <Img
        src={staticFile('sprites/cellar-bg.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: 1920,
          height: 1080,
          imageRendering: 'pixelated',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 340,
          top: 90,
          width: 460,
          height: 420,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,212,110,0.2) 0%, rgba(255,175,64,0.07) 45%, rgba(0,0,0,0) 75%)',
          opacity: lanternOpacity,
          pointerEvents: 'none',
        }}
      />
      {frame !== undefined && (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          {DUST_MOTES.map((m, idx) => {
            const dx = Math.sin(frame * m.speed + m.phase) * 14
            const dy = Math.cos(frame * m.speed * 0.8 + m.phase) * 10
            const op = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(frame * 0.07 + m.phase))
            return (
              <circle
                key={idx}
                cx={m.x + dx}
                cy={m.y + dy}
                r={m.r}
                fill="#fff1be"
                opacity={op}
              />
            )
          })}
        </svg>
      )}
      {redWash && (frame !== undefined || blinkOn) && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(224,78,60,${alertAlpha.toFixed(3)})`,
            pointerEvents: 'none',
          }}
        />
      )}
    </>
  )
}

export function ShutterIntro({ frame }: { frame: number }) {
  const introOpen = Math.min(1, frame / 12)
  const shutterH = Math.round((1 - introOpen) * 90)
  if (shutterH <= 0) return null
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: i * 90,
            height: shutterH,
            backgroundColor: '#1a120d',
          }}
        />
      ))}
    </div>
  )
}

export interface OutroCardProps {
  unitLabel: string
  unitTitle: string
  urlText: string
  extraNote?: string
  titleFont: string
  bodyFont: string
  monoFont: string
  frame?: number
  enterFrame?: number
}

export function OutroCard({
  unitLabel,
  unitTitle,
  urlText,
  extraNote,
  titleFont,
  bodyFont,
  monoFont,
  frame,
  enterFrame = 0,
}: OutroCardProps) {
  const { fps } = useVideoConfig()
  const localF = frame !== undefined ? Math.max(0, frame - enterFrame) : 30
  const pop =
    frame !== undefined
      ? spring({
          frame: localF,
          fps,
          config: { damping: 14, stiffness: 135, mass: 0.8 },
        })
      : 1
  const urlPop =
    frame !== undefined
      ? Math.max(0, Math.min(1, (localF - 10) / 10))
      : 1

  return (
    <div
      style={{
        position: 'absolute',
        left: 280,
        top: 165,
        width: 1360,
        padding: '44px 56px',
        backgroundColor: '#f2ead8',
        border: '12px solid #3a2a1c',
        boxShadow: 'inset 0 0 0 6px #c7b497, 0 18px 0 rgba(16,10,7,0.72)',
        borderRadius: 12,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
        transform: `scale(${(0.9 + pop * 0.1).toFixed(4)}) translateY(${Math.round((1 - pop) * 24)}px)`,
        opacity: Math.min(1, pop * 1.15),
      }}
    >
      <div
        style={{
          fontFamily: titleFont,
          fontSize: 22,
          color: '#fbf7ee',
          backgroundColor: '#497a5e',
          padding: '10px 26px',
          border: '5px solid #211612',
        }}
      >
        {unitLabel}
      </div>
      <div
        style={{
          fontFamily: bodyFont,
          fontWeight: 700,
          fontSize: 52,
          color: '#211612',
          lineHeight: 1.15,
        }}
      >
        {unitTitle}
      </div>
      <div
        style={{
          fontFamily: bodyFont,
          fontWeight: 600,
          fontSize: 30,
          color: '#524030',
        }}
      >
        Quesería Artesanal Montes de Zamora S.L. · Pareja 04: Álvaro Varas y Camila Yomaira
      </div>
      <div
        style={{
          marginTop: 6,
          fontFamily: monoFont,
          fontWeight: 700,
          fontSize: 24,
          color: '#294554',
          backgroundColor: '#fbf7ee',
          border: '4px solid #3e667a',
          padding: '12px 24px',
          borderRadius: 8,
          opacity: urlPop,
          transform: `translateY(${Math.round((1 - urlPop) * 10)}px)`,
        }}
      >
        {urlText}
      </div>
      {extraNote && (
        <div
          style={{
            fontFamily: bodyFont,
            fontWeight: 700,
            fontSize: 24,
            color: '#7a5a8c',
            opacity: urlPop,
          }}
        >
          {extraNote}
        </div>
      )}
    </div>
  )
}
