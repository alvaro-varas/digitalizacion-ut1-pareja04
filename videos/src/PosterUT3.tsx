import { Img, staticFile } from 'remotion'
import {
  PosterCanvas,
  PosterFooter,
  PosterHeadline,
  PosterKicker,
  PosterPill,
  posterBodyFont,
  posterMonoFont,
  posterTitleFont,
} from './components/PosterKit'
import { WallMicrobit2D } from './components/WallMicrobit2D'

const TEMP_SERIES = [10.4, 10.6, 10.9, 11.1, 11.3, 11.8, 12.4, 12.9, 12.6, 12.1, 11.7, 11.4, 11.2, 11.5, 11.9, 12.2, 11.8, 11.3]
const LUX_SERIES = [16, 18, 20, 19, 22, 48, 72, 68, 42, 24, 20, 18, 19, 21, 35, 56, 30, 19]

const CHART_W = 660
const CHART_H = 330
const PLOT_LEFT = 46
const PLOT_RIGHT = 616
const PLOT_TOP = 22
const PLOT_BOTTOM = 268

function chartPoints(series: number[], min: number, max: number): string {
  return series
    .map((value, index) => {
      const x = PLOT_LEFT + (index / (series.length - 1)) * (PLOT_RIGHT - PLOT_LEFT)
      const y = PLOT_BOTTOM - ((value - min) / (max - min)) * (PLOT_BOTTOM - PLOT_TOP)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

function PosterMonitor() {
  const tempPoints = chartPoints(TEMP_SERIES, 8, 14)
  const luxPoints = chartPoints(LUX_SERIES, 0, 100)
  const alertY = PLOT_BOTTOM - ((12 - 8) / (14 - 8)) * (PLOT_BOTTOM - PLOT_TOP)

  return (
    <div
      style={{
        position: 'absolute',
        left: 1112,
        top: 232,
        width: 736,
        transform: 'rotate(1.4deg)',
        transformOrigin: 'top left',
      }}
    >
      <div
        style={{
          backgroundColor: '#f2ead8',
          border: '12px solid #3a2a1c',
          borderRadius: 10,
          boxShadow: 'inset 0 0 0 6px #c7b497, 0 20px 0 rgba(9,6,4,0.75)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 22px',
            backgroundColor: '#241a12',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: '#58d68d',
                boxShadow: '0 0 12px 3px rgba(88,214,141,0.6)',
              }}
            />
            <span style={{ fontFamily: posterTitleFont, fontSize: 16, letterSpacing: 1, color: '#fbf7ee' }}>
              MONITOR UT3
            </span>
          </div>
          <span style={{ fontFamily: posterMonoFont, fontWeight: 700, fontSize: 17, color: '#7cc6ef' }}>
            Web Serial · 115200
          </span>
        </div>

        <div style={{ padding: '16px 24px 20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              marginBottom: 10,
              fontFamily: posterBodyFont,
              fontWeight: 700,
              fontSize: 20,
              textTransform: 'uppercase',
              color: '#3a2a1c',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 22, height: 6, backgroundColor: '#d9772e' }} />
              Temp °C
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 22, height: 6, backgroundColor: '#3e8cb8' }} />
              Luz
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#b23a2e' }}>
              <span
                style={{
                  width: 22,
                  height: 0,
                  borderTop: '4px dashed #b23a2e',
                }}
              />
              Umbral 12 °C
            </span>
          </div>

          <div
            style={{
              backgroundColor: '#fbf7ee',
              border: '4px solid #c7b497',
              borderRadius: 6,
            }}
          >
            <svg width="100%" viewBox={`0 0 ${CHART_W} ${CHART_H}`} style={{ display: 'block' }}>
              {[8, 10, 12, 14].map((tick) => {
                const y = PLOT_BOTTOM - ((tick - 8) / 6) * (PLOT_BOTTOM - PLOT_TOP)
                return (
                  <g key={tick}>
                    <line
                      x1={PLOT_LEFT}
                      y1={y}
                      x2={PLOT_RIGHT}
                      y2={y}
                      stroke="#d8cbb2"
                      strokeWidth={tick === 8 ? 4 : 2}
                      strokeDasharray={tick === 8 ? undefined : '8 8'}
                    />
                    <text
                      x={PLOT_LEFT - 10}
                      y={y + 5}
                      textAnchor="end"
                      fontFamily={posterMonoFont}
                      fontWeight={700}
                      fontSize={14}
                      fill="#6b5948"
                    >
                      {tick}
                    </text>
                  </g>
                )
              })}
              {[0, 50, 100].map((tick) => {
                const y = PLOT_BOTTOM - (tick / 100) * (PLOT_BOTTOM - PLOT_TOP)
                return (
                  <text
                    key={tick}
                    x={PLOT_RIGHT + 10}
                    y={y + 5}
                    textAnchor="start"
                    fontFamily={posterMonoFont}
                    fontWeight={700}
                    fontSize={13}
                    fill="#3e8cb8"
                  >
                    {tick}
                  </text>
                )
              })}
              <line
                x1={PLOT_LEFT}
                y1={alertY}
                x2={PLOT_RIGHT}
                y2={alertY}
                stroke="#b23a2e"
                strokeWidth={3}
                strokeDasharray="12 8"
              />
              <polyline
                points={luxPoints}
                fill="none"
                stroke="#3e8cb8"
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={tempPoints}
                fill="none"
                stroke="#d9772e"
                strokeWidth={7}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {TEMP_SERIES.map((value, index) => {
                const x = PLOT_LEFT + (index / (TEMP_SERIES.length - 1)) * (PLOT_RIGHT - PLOT_LEFT)
                const y = PLOT_BOTTOM - ((value - 8) / 6) * (PLOT_BOTTOM - PLOT_TOP)
                return <circle key={index} cx={x} cy={y} r={4.5} fill="#fbf7ee" stroke="#d9772e" strokeWidth={3} />
              })}
              <line
                x1={PLOT_LEFT}
                y1={PLOT_BOTTOM}
                x2={PLOT_RIGHT}
                y2={PLOT_BOTTOM}
                stroke="#6b5948"
                strokeWidth={3}
              />
            </svg>
          </div>

          <div style={{ display: 'flex', gap: 14, marginTop: 16 }}>
            {[
              { label: 'TEMP', value: '12,4 °C', color: '#b5531a' },
              { label: 'LUZ', value: '48', color: '#2b6e92' },
              { label: 'ALERT', value: '0', color: '#355c46' },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  flex: 1,
                  backgroundColor: '#fbf7ee',
                  border: `4px solid ${stat.color}`,
                  borderRadius: 6,
                  padding: '8px 10px 10px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontFamily: posterTitleFont, fontSize: 11, letterSpacing: 1, color: stat.color }}>
                  {stat.label}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: posterBodyFont,
                    fontWeight: 700,
                    fontSize: 32,
                    lineHeight: 1,
                    color: '#241a12',
                  }}
                >
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * UT3 poster: the micro:bit sends telemetry to a live cloud dashboard.
 */
export function PosterUT3() {
  return (
    <PosterCanvas
      side="left"
      tint="linear-gradient(135deg, rgba(86,128,214,0.22) 0%, rgba(86,128,214,0) 45%, rgba(122,90,228,0.28) 100%)"
    >
      {/* Giant warm lantern glow behind the scene */}
      <div
        style={{
          position: 'absolute',
          left: 280,
          top: 120,
          width: 760,
          height: 620,
          background:
            'radial-gradient(circle at 50% 50%, rgba(240,185,84,0.2) 0%, rgba(240,185,84,0) 62%)',
        }}
      />

      {/* Paquito presenting the dashboard */}
      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 1000,
          width: 330,
          height: 30,
          borderRadius: '50%',
          backgroundColor: 'rgba(9,6,4,0.55)',
        }}
      />
      <Img
        src={staticFile('sprites/mouse-hat-magic.png')}
        style={{
          position: 'absolute',
          left: 72,
          top: 552,
          width: 464,
          height: 464,
          imageRendering: 'pixelated',
          filter: 'drop-shadow(0 14px 0 rgba(9,6,4,0.45))',
        }}
      />

      {/* Edge node: micro:bit v2 (exact x4 integer scale) */}
      <WallMicrobit2D
        left={486}
        top={496}
        scale={4}
        matrixMode="ok"
        blinkOn
        usbPulse
        cableLength={142}
      />

      {/* JSON payload travelling from the board to the dashboard */}
      <div
        style={{
          position: 'absolute',
          left: 780,
          top: 692,
          transform: 'rotate(-4deg)',
          padding: '10px 14px',
          backgroundColor: '#1d2f3c',
          border: '5px solid #7cd0ff',
          boxShadow: '0 8px 0 rgba(9,6,4,0.85)',
          fontFamily: posterMonoFont,
          fontWeight: 700,
          fontSize: 18,
          color: '#b8e8ff',
          whiteSpace: 'nowrap',
        }}
      >
        {'{"temp":12.4,"lux":48}'}
      </div>

      {/* Jorgito checking the live monitor */}
      <div
        style={{
          position: 'absolute',
          left: 782,
          top: 1016,
          width: 220,
          height: 20,
          borderRadius: '50%',
          backgroundColor: 'rgba(9,6,4,0.55)',
        }}
      />
      <Img
        src={staticFile('sprites/cat-curious.png')}
        style={{
          position: 'absolute',
          left: 788,
          top: 836,
          width: 208,
          height: 208,
          imageRendering: 'pixelated',
          filter: 'drop-shadow(0 10px 0 rgba(9,6,4,0.45))',
        }}
      />

      {/* Live monitor card with Chart.js preview */}
      <PosterMonitor />

      {/* Supabase cloud sticker over the monitor */}
      <div
        style={{
          position: 'absolute',
          left: 1038,
          top: 170,
          transform: 'rotate(-3deg)',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '12px 22px',
          backgroundColor: '#294554',
          border: '6px solid #1a120d',
          boxShadow: '0 10px 0 rgba(9,6,4,0.85)',
        }}
      >
        <svg width={54} height={34} viewBox="0 0 54 34" shapeRendering="crispEdges">
          <path
            d="M10 30 H44 V24 H50 V14 H44 V10 H34 V4 H20 V10 H10 V18 H4 V24 H10 Z"
            fill="#dfeaf4"
            stroke="#1a120d"
            strokeWidth={3}
          />
        </svg>
        <span style={{ fontFamily: posterTitleFont, fontSize: 15, letterSpacing: 1, color: '#fbf7ee' }}>
          SUPABASE · EU-WEST-1
        </span>
      </div>

      {/* Pilot cost badge */}
      <div
        style={{
          position: 'absolute',
          left: 1152,
          top: 846,
          transform: 'rotate(-2deg)',
          padding: '13px 22px 11px',
          backgroundColor: '#f0b954',
          border: '7px solid #1a120d',
          boxShadow: '0 10px 0 rgba(9,6,4,0.85)',
          fontFamily: posterTitleFont,
          fontSize: 20,
          lineHeight: 1.15,
          letterSpacing: 1,
          color: '#1a120d',
          whiteSpace: 'nowrap',
        }}
      >
        PILOTO 0 € · SIN SERVIDOR
      </div>

      {/* Left text block */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 64,
          width: 900,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <PosterKicker text="UT3 · Cloud & Dashboard" color="#7a5a8c" />
        <PosterHeadline
          fontSize={122}
          lines={[{ text: 'Del sensor' }, { text: 'a la nube', color: '#9ad4ff' }]}
        />
        <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
          <PosterPill text="Web Serial" color="#69b3d6" />
          <PosterPill text="Chart.js" color="#e8b948" />
          <PosterPill text="Supabase · RLS" color="#a48be0" />
        </div>
      </div>

      <PosterFooter accent="#9ad4ff" />
    </PosterCanvas>
  )
}
