import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Img, staticFile } from 'remotion'
import { loadFont as loadChakra } from '@remotion/google-fonts/ChakraPetch'
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono'
import { loadFont as loadPressStart } from '@remotion/google-fonts/PressStart2P'

const chakra = loadChakra('normal', { weights: ['600', '700'], subsets: ['latin'] })
const mono = loadMono('normal', { weights: ['700'], subsets: ['latin'] })
const pressStart = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] })

export const posterBodyFont = chakra.fontFamily
export const posterMonoFont = mono.fontFamily
export const posterTitleFont = pressStart.fontFamily

export const POSTER_INK = '#1a120d'
export const POSTER_CREAM = '#fbf7ee'
export const POSTER_GOLD = '#f0b954'

export function PosterCanvas({
  side,
  tint,
  backdrop,
  children,
}: {
  side: 'left' | 'right'
  tint?: string
  backdrop?: ReactNode
  children: ReactNode
}) {
  const from = side === 'left' ? '90deg' : '270deg'
  return (
    <AbsoluteFill style={{ backgroundColor: '#140e0a', overflow: 'hidden' }}>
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
      {backdrop}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(${from}, rgba(14,9,7,0.95) 0%, rgba(14,9,7,0.86) 32%, rgba(14,9,7,0.24) 60%, rgba(14,9,7,0.58) 100%)`,
        }}
      />
      {tint && <div style={{ position: 'absolute', inset: 0, background: tint }} />}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset 0 0 180px 50px rgba(9,6,4,0.88)',
        }}
      />
      {children}
    </AbsoluteFill>
  )
}

export function PosterKicker({
  text,
  color,
  textColor = POSTER_CREAM,
  style,
}: {
  text: string
  color: string
  textColor?: string
  style?: CSSProperties
}) {
  return (
    <div
      style={{
        display: 'inline-block',
        padding: '13px 24px 11px',
        backgroundColor: color,
        border: '6px solid #1a120d',
        boxShadow: '0 8px 0 rgba(9,6,4,0.85)',
        fontFamily: posterTitleFont,
        fontSize: 22,
        lineHeight: 1.1,
        letterSpacing: 2,
        color: textColor,
        textTransform: 'uppercase',
        ...style,
      }}
    >
      {text}
    </div>
  )
}

export function PosterHeadline({
  lines,
  fontSize,
  align = 'left',
}: {
  lines: Array<{ text: string; color?: string }>
  fontSize: number
  align?: 'left' | 'right'
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'right' ? 'flex-end' : 'flex-start',
        fontFamily: posterBodyFont,
        fontWeight: 700,
        fontSize,
        lineHeight: 0.94,
        letterSpacing: -1,
        textTransform: 'uppercase',
      }}
    >
      {lines.map((line) => (
        <span
          key={line.text}
          style={
            {
              color: line.color ?? POSTER_CREAM,
              WebkitTextStroke: '14px #1a120d',
              paintOrder: 'stroke fill',
              textShadow: '0 12px 0 rgba(9,6,4,0.8)',
              whiteSpace: 'nowrap',
            } as CSSProperties
          }
        >
          {line.text}
        </span>
      ))}
    </div>
  )
}

export function PosterPill({ text, color }: { text: string; color: string }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 20px',
        backgroundColor: 'rgba(20,13,9,0.9)',
        border: `5px solid ${color}`,
        boxShadow: '0 7px 0 rgba(9,6,4,0.78)',
        fontFamily: posterBodyFont,
        fontWeight: 700,
        fontSize: 30,
        lineHeight: 1,
        textTransform: 'uppercase',
        color: POSTER_CREAM,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 14, height: 14, backgroundColor: color, display: 'inline-block' }} />
      {text}
    </div>
  )
}

export function PosterStat({
  label,
  value,
  note,
  color,
}: {
  label: string
  value: string
  note: string
  color: string
}) {
  return (
    <div
      style={{
        flex: 1,
        backgroundColor: 'rgba(18,12,8,0.9)',
        border: `5px solid ${color}`,
        boxShadow: '0 8px 0 rgba(9,6,4,0.8)',
        padding: '16px 12px 14px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontFamily: posterTitleFont,
          fontSize: 13,
          lineHeight: 1.25,
          color,
          letterSpacing: 1,
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: posterBodyFont,
          fontWeight: 700,
          fontSize: 38,
          lineHeight: 1,
          color: POSTER_CREAM,
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </div>
      <div
        style={{
          marginTop: 8,
          fontFamily: posterBodyFont,
          fontWeight: 600,
          fontSize: 20,
          lineHeight: 1.1,
          color: '#d8e3da',
        }}
      >
        {note}
      </div>
    </div>
  )
}

export function PosterFooter({ accent = POSTER_GOLD }: { accent?: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 66,
        padding: '14px 56px 0',
        background: 'linear-gradient(180deg, rgba(9,6,4,0) 0%, rgba(9,6,4,0.9) 55%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: posterTitleFont,
        fontSize: 14,
        lineHeight: 1,
        letterSpacing: 1,
        color: 'rgba(251,247,238,0.88)',
        textShadow: '0 3px 0 rgba(9,6,4,0.9)',
      }}
    >
      <span>QUESERÍA MONTES DE ZAMORA · PAREJA 04</span>
      <span style={{ color: accent }}>INDUSTRIA 4.0 · PIXEL ART</span>
    </div>
  )
}
