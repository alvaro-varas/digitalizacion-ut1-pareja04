import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont as loadChakra } from '@remotion/google-fonts/ChakraPetch'
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono'
import { loadFont as loadPressStart } from '@remotion/google-fonts/PressStart2P'
import { Microbit3D, type MatrixMode } from './Microbit3D'

const { fontFamily: bodyFont } = loadChakra('normal', {
  weights: ['600', '700'],
  subsets: ['latin'],
})
const { fontFamily: titleFont } = loadPressStart('normal', {
  weights: ['400'],
  subsets: ['latin'],
})
const { fontFamily: monoFont } = loadMono('normal', {
  weights: ['700'],
  subsets: ['latin'],
})

const W = 1920
const H = 1080
const SCALE = 3 // 640x360 logical HD-2D canvas -> exact 3x = 1920x1080

// Timeline synced to exact ElevenLabs word timestamps (30 fps, 570 frames = 19.0 s)
const CAT_START = 18 // 0.60 s
const DOOR_OPEN_START = 78 // 2.60 s
const ALERT_FRAME = 132 // 4.40 s ("¡Uy! ¿Qué es esa equis roja?")
const MOUSE_START = 225 // 7.50 s ("¡Quieto! Subiste de 12 grados.")
const HAT_POP_FRAME = 290 // 9.67 s ("Mira la micro:bit:")
const BOARD_OPEN_FRAME = 306 // 10.20 s
const STEP_SENSORS = 346 // 11.53 s ("lee sensores cada 2 segundos,")
const STEP_MATRIX = 403 // 13.43 s ("marca alerta en sus LEDs,")
const STEP_P0 = 451 // 15.03 s ("activa el pin P0")
const STEP_USB = 494 // 16.47 s ("y envía datos por USB.")

function temperatureForFrame(frame: number): number {
  if (frame < 88) return 11.5
  if (frame < 112) return 11.8
  if (frame < ALERT_FRAME) return 12.0
  if (frame < 170) return 12.7
  return 13.1
}

function activeStep(frame: number): 0 | 1 | 2 | 3 | 4 {
  if (frame < STEP_SENSORS) return 0
  if (frame < STEP_MATRIX) return 1
  if (frame < STEP_P0) return 2
  if (frame < STEP_USB) return 3
  return 4
}

export function PilotUT1() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const isAlert = frame >= ALERT_FRAME
  const isBoardOpen = frame >= BOARD_OPEN_FRAME
  const isHatMagicPhase = frame >= MOUSE_START && frame < BOARD_OPEN_FRAME
  const blinkOn = Math.floor(frame / 7) % 2 === 0
  const step = activeStep(frame)

  const tempVal = temperatureForFrame(frame)
  const tempLabel = `${tempVal.toFixed(1).replace('.', ',')} °C`

  // Smooth spring entrance for the slate blackboard emerging from the top hat
  const boardProgress = spring({
    frame: Math.max(0, frame - BOARD_OPEN_FRAME),
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.9 },
  })
  const boardScale = isBoardOpen ? interpolate(boardProgress, [0, 1], [0.08, 1]) : 0
  const boardX = isBoardOpen ? interpolate(boardProgress, [0, 1], [340, 0]) : 340
  const boardY = isBoardOpen ? interpolate(boardProgress, [0, 1], [210, 0]) : 210

  // Cat motion & pose
  const catWalkT = Math.min(1, Math.max(0, (frame - 4) / 52))
  const catXAct1 = isAlert
    ? Math.max(210, Math.round((130 + catWalkT * 210 - Math.min(54, (frame - ALERT_FRAME) * 4.5)) / 3) * 3)
    : Math.round((130 + catWalkT * 210) / 3) * 3
  const catJumpY = isAlert && frame < ALERT_FRAME + 20 ? -Math.round(Math.sin(((frame - ALERT_FRAME) / 20) * Math.PI) * 38) : 0
  const catWalkBob = !isAlert && frame >= 4 && frame < 56 && Math.floor(frame / 6) % 2 === 0 ? -4 : 0
  const catTalking =
    (frame >= CAT_START + 7 && frame <= CAT_START + 109) ||
    (frame >= CAT_START + 135 && frame <= CAT_START + 196)
  const catTalkBob = catTalking && Math.floor(frame / 8) % 2 === 0 ? -3 : 0
  const catLeft = isBoardOpen ? 16 : catXAct1
  const catTop = isBoardOpen ? 580 + catTalkBob : 532 + catWalkBob + catJumpY + catTalkBob
  const catSize = isBoardOpen ? 248 : 296

  // Mouse motion & pose (magic hat -> professor pointer on blackboard)
  const mouseEnter = Math.min(1, Math.max(0, (frame - MOUSE_START) / 22))
  const mouseLeft = isBoardOpen
    ? 1624
    : Math.round(interpolate(mouseEnter, [0, 1], [1560, 1280]))
  const mouseTalking = frame >= MOUSE_START + 2 && frame <= MOUSE_START + 324
  const mouseTalkBob = mouseTalking && Math.floor(frame / 9) % 2 === 0 ? -3 : 0
  const mouseTop = isBoardOpen ? 544 + mouseTalkBob : 492 + mouseTalkBob
  const mouseSize = isBoardOpen ? 276 : 336

  // Cold-room door light crack
  const doorCrack = Math.round(Math.max(0, Math.min(1, (frame - DOOR_OPEN_START) / 32)) * 120)

  // Magic sparkles bursting from top hat
  const sparkT = Math.max(0, Math.min(1, (frame - HAT_POP_FRAME + 12) / 30))

  // 3D BBC micro:bit v2 showcase rotation (shows front, smooth 360° flip to reveal back sensors/JST, settles hero 3/4)
  let rotY = -0.35
  let rotX = 0.14
  if (frame >= BOARD_OPEN_FRAME && frame < STEP_MATRIX) {
    // Full smooth spin to show back nRF52833 temperature sensor, JST battery port, piezo speaker!
    const spinT = Math.max(0, Math.min(1, (frame - (BOARD_OPEN_FRAME + 14)) / 78))
    const ease = spinT < 0.5 ? 2 * spinT * spinT : 1 - Math.pow(-2 * spinT + 2, 2) / 2
    rotY = -0.35 + ease * Math.PI * 2
    rotX = 0.12 + Math.sin(spinT * Math.PI) * 0.16
  } else if (frame >= STEP_MATRIX && frame < STEP_P0) {
    rotY = -0.18 + Math.sin((frame - STEP_MATRIX) * 0.08) * 0.1
    rotX = 0.08
  } else if (frame >= STEP_P0 && frame < STEP_USB) {
    rotY = 0.28
    rotX = 0.18
  } else if (frame >= STEP_USB) {
    rotY = -0.22
    rotX = -0.18
  }

  const normalizedRot = ((rotY % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  const showingBack = normalizedRot > Math.PI * 0.52 && normalizedRot < Math.PI * 1.48

  const matrixMode: MatrixMode =
    step <= 1
      ? 'ok'
      : step === 2 && frame < STEP_MATRIX + 24
        ? 'ghost'
        : 'no'

  // Dialogue caption bar
  let speaker = 'GATO CURIOSO'
  let speakerBg = '#9e4c1e'
  let subtitle = '¿Y si abro la puerta un poquito para oler ese queso?'
  if (frame >= ALERT_FRAME && frame < MOUSE_START) {
    subtitle = '¡Uy! ¿Qué es esa equis roja?'
  } else if (frame >= MOUSE_START && frame < BOARD_OPEN_FRAME) {
    speaker = 'RATÓN PROFESOR'
    speakerBg = '#355c46'
    subtitle = '¡Quieto! Subiste de 12 °C. Mira la micro:bit v2.'
  } else if (frame >= BOARD_OPEN_FRAME && step <= 1) {
    speaker = 'RATÓN PROFESOR'
    speakerBg = '#355c46'
    subtitle = 'Lee sensores cada 2000 ms (temperatura, luz y eje Z).'
  } else if (step === 2) {
    speaker = 'RATÓN PROFESOR'
    speakerBg = '#355c46'
    subtitle = 'Marca alerta en la matriz 5×5: Ghost y luego No (X).'
  } else if (step === 3) {
    speaker = 'RATÓN PROFESOR'
    speakerBg = '#355c46'
    subtitle = 'Activa el pin P0 para disparar la alarma local en la cámara.'
  } else if (step === 4) {
    speaker = 'RATÓN PROFESOR'
    speakerBg = '#355c46'
    subtitle = 'Y envía la trama JSON por USB serie a 115200 baudios.'
  }

  // Smooth BGM ducking: softer while speaking
  const speakingNow = frame >= CAT_START && frame <= MOUSE_START + 324
  const bgmVolume = speakingNow ? 0.32 : 0.48

  // Pixel shutter intro (0..12)
  const introOpen = Math.min(1, frame / 12)
  const shutterH = Math.round((1 - introOpen) * 90)

  // Wall micro:bit mini 5x5 matrix pattern for Act 1 & 2
  const miniMatrix = isAlert
    ? ['10001', '01010', '00100', '01010', '10001']
    : ['00000', '01010', '00000', '10001', '01110']

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a120d', overflow: 'hidden' }}>
      {/* Real ElevenLabs studio soundtrack & foley SFX + Castilian voices */}
      <Audio src={staticFile('audio/pilot-music-real.wav')} volume={bgmVolume} />
      <Sequence from={CAT_START} durationInFrames={202}>
        <Audio src={staticFile('audio/pilot-cat.wav')} volume={1} />
      </Sequence>
      <Sequence from={MOUSE_START} durationInFrames={330}>
        <Audio src={staticFile('audio/pilot-mouse.wav')} volume={1} />
      </Sequence>
      <Sequence from={ALERT_FRAME} durationInFrames={40}>
        <Audio src={staticFile('audio/sfx-alert.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={HAT_POP_FRAME} durationInFrames={55}>
        <Audio src={staticFile('audio/sfx-hat-pop.wav')} volume={0.62} />
      </Sequence>
      {[STEP_SENSORS, STEP_MATRIX, STEP_P0, STEP_USB].map((sf) => (
        <Sequence key={sf} from={sf} durationInFrames={36}>
          <Audio src={staticFile('audio/sfx-chalk.wav')} volume={0.38} />
        </Sequence>
      ))}

      {/* High-detail HD-2D Cellar Background (640x360 scaled exact 3x -> 1920x1080) */}
      <Img
        src={staticFile('sprites/cellar-bg.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: W,
          height: H,
          imageRendering: 'pixelated',
        }}
      />

      {/* Subtle warm animated lantern flicker glow */}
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

      {/* Cold-room door light beam opening as Cat lets warm air in */}
      {!isBoardOpen && doorCrack > 0 && (
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <polygon
            points={`295,285 ${295 + doorCrack * 2.4},820 265,820 265,285`}
            fill="rgba(195,228,255,0.22)"
          />
          <rect x={262} y={285} width={22} height={530} fill="rgba(235,246,255,0.34)" />
        </svg>
      )}

      {/* Subtle red alert wash over cellar when > 12 °C */}
      {!isBoardOpen && isAlert && blinkOn && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(224,78,60,0.12)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Wall-mounted micro:bit v2 unit in Act 1 & 2 */}
      {!isBoardOpen && (
        <div
          style={{
            position: 'absolute',
            left: 1320,
            top: 320,
            width: 198,
            height: 168,
            backgroundColor: '#1f232b',
            border: '6px solid #f2ead8',
            boxShadow: '0 8px 0 #211612',
            borderRadius: 12,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 16px)', gap: 6 }}>
            {miniMatrix.map((row, r) =>
              row.split('').map((cell, c) => (
                <div
                  key={`${r}-${c}`}
                  style={{
                    width: 16,
                    height: 16,
                    backgroundColor:
                      cell === '1'
                        ? isAlert
                          ? blinkOn
                            ? '#ff5a47'
                            : '#b23228'
                          : '#74e39b'
                        : '#2f2124',
                  }}
                />
              )),
            )}
          </div>
          <div style={{ width: 136, height: 14, backgroundColor: '#deb545', borderRadius: 2 }} />
          {/* USB cable dropping cleanly down to wooden floor */}
          <div
            style={{
              position: 'absolute',
              bottom: -360,
              left: 92,
              width: 12,
              height: 356,
              backgroundColor: '#36586b',
              borderLeft: '3px solid #6b9cb8',
              borderRight: '3px solid #1b2d38',
            }}
          />
        </div>
      )}

      {/* Top-right temperature telemetry badge during Act 1 & 2 */}
      {!isBoardOpen && (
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
            {isAlert ? 'ALERTA > 12 °C' : 'TEMP. CÁMARA'}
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
              fontSize: 56,
              color: isAlert ? '#b23a2e' : '#211612',
            }}
          >
            <div
              style={{
                width: 24,
                height: 52,
                borderRadius: 12,
                backgroundColor: isAlert ? '#e05a47' : '#497a5e',
                border: '4px solid #211612',
              }}
            />
            <span>{tempLabel}</span>
          </div>
        </div>
      )}

      {/* Top-left subtle pill (only in cellar Acts 1-2 so blackboard stays clean) */}
      {!isBoardOpen && (
        <div
          style={{
            position: 'absolute',
            left: 48,
            top: 44,
            padding: '8px 18px',
            backgroundColor: 'rgba(33,22,18,0.88)',
            border: '4px solid #8c7660',
            fontFamily: bodyFont,
            fontWeight: 700,
            fontSize: 22,
            color: '#f2ead8',
          }}
        >
          UT1 · PILOTO HD-2D
        </div>
      )}

      {/* Dim cellar softly when the magical slate blackboard opens */}
      {isBoardOpen && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(18, 13, 10, ${Math.min(0.68, boardProgress * 0.68)})`,
          }}
        />
      )}

      {/* ACT 3: Slate Blackboard (Pizarra) pulled out of the magician top hat */}
      {isBoardOpen && (
        <div
          style={{
            position: 'absolute',
            left: 256,
            top: 38,
            width: 1408,
            height: 740,
            transform: `translate(${boardX}px, ${boardY}px) scale(${boardScale})`,
            transformOrigin: 'center center',
            backgroundColor: '#1f2d26',
            border: '20px solid #6e3d1e',
            boxShadow: 'inset 0 0 0 6px #3f2210, 0 18px 0 rgba(16,10,7,0.82)',
            borderRadius: 12,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Subtle chalkboard texture & header */}
          <div
            style={{
              padding: '20px 36px 14px',
              borderBottom: '3px dashed rgba(242,234,216,0.35)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ fontFamily: titleFont, fontSize: 24, color: '#f7e6b2' }}>
              BBC micro:bit v2 · NODO EDGE (UT2)
            </div>
            <div
              style={{
                fontFamily: bodyFont,
                fontWeight: 700,
                fontSize: 24,
                color: '#d8e3da',
                backgroundColor: 'rgba(0,0,0,0.28)',
                padding: '6px 16px',
                borderRadius: 6,
                border: '2px solid rgba(242,234,216,0.35)',
              }}
            >
              {showingBack ? 'DORSO: CPU / Temp + JST' : 'FRENTE: LEDs 5×5 + Pin P0'}
            </div>
          </div>

          {/* Two-column board layout: 3D pixel micro:bit (left) + chalk flowchart (right) */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              padding: '20px 34px 28px',
              gap: 28,
              alignItems: 'center',
            }}
          >
            {/* LEFT: Rotating 3D Pixel-Art BBC micro:bit v2 */}
            <div
              style={{
                width: 600,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <Microbit3D
                width={196}
                height={162}
                scaleFactor={SCALE}
                rotationY={rotY}
                rotationX={rotX}
                matrixMode={matrixMode}
                blinkOn={blinkOn}
                p0Active={step >= 3}
                usbPulse={step >= 4 && blinkOn}
              />
              <div
                style={{
                  marginTop: -6,
                  fontFamily: monoFont,
                  fontWeight: 700,
                  fontSize: 20,
                  color: step >= 4 ? '#8bd6ff' : step >= 3 ? '#ff917a' : '#f2ead8',
                  textAlign: 'center',
                  backgroundColor: 'rgba(0,0,0,0.32)',
                  padding: '6px 16px',
                  borderRadius: 6,
                }}
              >
                {showingBack
                  ? 'nRF52833 (Temp) · Altavoz · JST'
                  : step === 4
                    ? 'USB TX/RX · 115200 baudios'
                    : step === 3
                      ? 'Anillo 0 (P0) = 1 → Alerta local'
                      : step === 2
                        ? 'Matriz 5×5: Ghost → No (X)'
                        : 'Vista 3D pixel art (frente y dorso)'}
              </div>
            </div>

            {/* RIGHT: Chalk Flowchart drawn step by step */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 14,
              }}
            >
              {[
                {
                  id: 1,
                  frameAt: STEP_SENSORS,
                  title: '1. SENSORES (cada 2000 ms)',
                  detail: 'Temp > 12 °C · Luz > 50 · Z ±1500 mg',
                  accent: '#78c996',
                },
                {
                  id: 2,
                  frameAt: STEP_MATRIX,
                  title: '2. MATRIZ 5×5 LED',
                  detail: 'Ghost (temp) → Alerta general No (X)',
                  accent: '#ff7d6b',
                },
                {
                  id: 3,
                  frameAt: STEP_P0,
                  title: '3. PIN P0 = 1 (LOCAL)',
                  detail: 'Activa aviso en la cámara sin Internet',
                  accent: '#f5cb5c',
                },
                {
                  id: 4,
                  frameAt: STEP_USB,
                  title: '4. USB SERIE (115200 baudios)',
                  detail: '{"temp":13,"lux":20,"acc":350,"alert":1}',
                  accent: '#7cd0ff',
                  mono: true,
                },
              ].map((item, idx) => {
                const visible = frame >= item.frameAt
                const active = step === item.id
                return (
                  <div key={item.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
                    {idx > 0 && (
                      <div
                        style={{
                          textAlign: 'center',
                          fontFamily: bodyFont,
                          fontSize: 22,
                          lineHeight: 0.9,
                          color: visible ? item.accent : 'rgba(242,234,216,0.2)',
                          marginBottom: 4,
                        }}
                      >
                        ↓
                      </div>
                    )}
                    <div
                      style={{
                        padding: '14px 20px',
                        borderRadius: 8,
                        border: `4px ${active ? 'solid' : 'dashed'} ${visible ? item.accent : 'rgba(242,234,216,0.22)'}`,
                        backgroundColor: active
                          ? 'rgba(255,255,255,0.12)'
                          : visible
                            ? 'rgba(0,0,0,0.22)'
                            : 'rgba(0,0,0,0.1)',
                        opacity: visible ? 1 : 0.36,
                        transform: active ? 'translateX(6px)' : 'none',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: bodyFont,
                          fontWeight: 700,
                          fontSize: 25,
                          color: visible ? item.accent : '#9aa69e',
                        }}
                      >
                        {item.title}
                      </div>
                      <div
                        style={{
                          marginTop: 4,
                          fontFamily: item.mono ? monoFont : bodyFont,
                          fontWeight: item.mono ? 700 : 600,
                          fontSize: item.mono ? 20 : 22,
                          color: visible ? '#fbf7ee' : '#7f8c83',
                        }}
                      >
                        {item.detail}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Chalk ledge tray */}
          <div
            style={{
              height: 18,
              backgroundColor: '#8b4e26',
              borderTop: '4px solid #3a1f0e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 48,
            }}
          >
            <div style={{ width: 64, height: 8, backgroundColor: '#fbf7ee', borderRadius: 2 }} />
            <div style={{ width: 42, height: 8, backgroundColor: '#f5d273', borderRadius: 2 }} />
            <div style={{ width: 52, height: 8, backgroundColor: '#ff9685', borderRadius: 2 }} />
          </div>
        </div>
      )}

      {/* Ground contact shadow & high-detail 64-96px+ Cat sprite */}
      <div
        style={{
          position: 'absolute',
          left: catLeft + Math.round(catSize * 0.15),
          top: catTop + Math.round(catSize * 0.9),
          width: Math.round(catSize * 0.72),
          height: 20,
          borderRadius: '50%',
          backgroundColor: 'rgba(20,12,8,0.48)',
        }}
      />
      <Img
        src={staticFile('sprites/cat-curious.png')}
        style={{
          position: 'absolute',
          left: catLeft,
          top: catTop,
          width: catSize,
          height: catSize,
          imageRendering: 'pixelated',
          transformOrigin: 'center bottom',
          transform:
            isAlert && !isBoardOpen
              ? `rotate(${frame < ALERT_FRAME + 16 ? -9 : -3}deg) scale(${frame < ALERT_FRAME + 10 ? 0.94 : 1.0}, ${frame < ALERT_FRAME + 10 ? 1.12 : 1.0})`
              : 'none',
        }}
      />

      {/* Alert / Question badge floating over Cat in Act 1 */}
      {!isBoardOpen && isAlert && (
        <div
          style={{
            position: 'absolute',
            left: catLeft + 112,
            top: catTop - 52,
            width: 68,
            height: 68,
            backgroundColor: '#fbf7ee',
            border: '6px solid #211612',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: titleFont,
            fontSize: 34,
            color: '#d93d2e',
          }}
        >
          !
        </div>
      )}

      {/* Mouse Professor sprite (tips magic top hat in Act 2, points at blackboard in Act 3!) */}
      {(isHatMagicPhase || isBoardOpen || frame >= MOUSE_START - 20) && (
        <>
          <div
            style={{
              position: 'absolute',
              left: mouseLeft + Math.round(mouseSize * 0.18),
              top: mouseTop + Math.round(mouseSize * 0.93),
              width: Math.round(mouseSize * 0.58),
              height: 20,
              borderRadius: '50%',
              backgroundColor: 'rgba(20,12,8,0.52)',
            }}
          />
          <Img
            src={staticFile(
              isBoardOpen ? 'sprites/mouse-professor.png' : 'sprites/mouse-hat-magic.png',
            )}
            style={{
              position: 'absolute',
              left: mouseLeft,
              top: mouseTop,
              width: mouseSize,
              height: mouseSize,
              imageRendering: 'pixelated',
            }}
          />
        </>
      )}

      {/* Golden sparkle burst when Mouse tips the top hat right before blackboard pops */}
      {isHatMagicPhase && frame >= HAT_POP_FRAME - 12 && (
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          {[
            [-140, -120],
            [-210, -50],
            [-95, -185],
            [-180, -165],
            [-60, -80],
          ].map(([dx, dy], i) => {
            const sx = mouseLeft + 95 + dx * sparkT
            const sy = mouseTop + 170 + dy * sparkT
            const r = Math.round((1 - sparkT * 0.45) * 18)
            return (
              <polygon
                key={i}
                points={`${sx},${sy - r} ${sx + 5},${sy - 5} ${sx + r},${sy} ${sx + 5},${sy + 5} ${sx},${sy + r} ${sx - 5},${sy + 5} ${sx - r},${sy} ${sx - 5},${sy - 5}`}
                fill={i % 2 === 0 ? '#ffe478' : '#fff7cc'}
                opacity={1 - sparkT * 0.6}
              />
            )
          })}
        </svg>
      )}

      {/* Bottom RPG Subtitle Bar (clean Chakra Petch typography — crystal clear Spanish & digits) */}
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
            fontFamily: bodyFont,
            fontWeight: 700,
            fontSize: 44,
            lineHeight: 1.22,
            color: '#211612',
          }}
        >
          {subtitle}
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

      {/* Crisp intro shutter wipe */}
      {shutterH > 0 && (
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
      )}
    </AbsoluteFill>
  )
}
