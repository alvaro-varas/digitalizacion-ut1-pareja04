import { Img, staticFile } from 'remotion'

export interface DialogueBarProps {
  speaker: 'JORGITO' | 'PAQUITO'
  text: string
  blinkOn: boolean
  titleFont: string
  bodyFont: string
}

export function DialogueBar({ speaker, text, blinkOn, titleFont, bodyFont }: DialogueBarProps) {
  const speakerBg = speaker === 'JORGITO' ? '#9e4c1e' : '#355c46'
  const fontSize = text.length > 140 ? 32 : text.length > 110 ? 35 : text.length > 90 ? 38 : 40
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
      {blinkOn && (
        <div
          style={{
            position: 'absolute',
            right: 28,
            bottom: 22,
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
}

export function TempHudBadge({
  tempLabel,
  isAlert,
  blinkOn,
  titleFont,
  bodyFont,
  subLabel,
}: TempHudBadgeProps) {
  return (
    <div
      style={{
        position: 'absolute',
        right: 54,
        top: 44,
        width: 440,
        backgroundColor: '#f2ead8',
        border: `8px solid ${isAlert ? '#b23a2e' : '#355c46'}`,
        boxShadow: '0 8px 0 #211612',
      }}
    >
      <div
        style={{
          backgroundColor: isAlert ? (blinkOn ? '#e05a47' : '#b23a2e') : '#497a5e',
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
            width: 24,
            height: 50,
            borderRadius: 12,
            backgroundColor: isAlert ? '#e05a47' : '#497a5e',
            border: '4px solid #211612',
          }}
        />
        <span>{tempLabel}</span>
      </div>
    </div>
  )
}

export function CellarBackdrop({ blinkOn, redWash = false }: { blinkOn: boolean; redWash?: boolean }) {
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
            'radial-gradient(circle, rgba(255,212,110,0.18) 0%, rgba(255,175,64,0.06) 45%, rgba(0,0,0,0) 75%)',
          opacity: blinkOn ? 0.95 : 0.72,
          pointerEvents: 'none',
        }}
      />
      {redWash && blinkOn && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(224,78,60,0.12)',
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
}

export function OutroCard({
  unitLabel,
  unitTitle,
  urlText,
  extraNote,
  titleFont,
  bodyFont,
  monoFont,
}: OutroCardProps) {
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
          }}
        >
          {extraNote}
        </div>
      )}
    </div>
  )
}
