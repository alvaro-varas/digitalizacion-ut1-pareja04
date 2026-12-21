import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont as loadChakra } from '@remotion/google-fonts/ChakraPetch'
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono'
import { loadFont as loadPressStart } from '@remotion/google-fonts/PressStart2P'
import { CellarDoor } from '../src/components/CellarDoor'
import { ChisteraBoard } from '../src/components/ChisteraBoard'
import { DiagramCard, ReadmeExcerptCard } from '../src/components/RepoEvidence'
import {
  CellarBackdrop,
  DialogueBar,
  OutroCard,
  ShutterIntro,
  TempHudBadge,
} from '../src/components/StageChrome'
import { WallMicrobit2D } from '../src/components/WallMicrobit2D'
import { Microbit3D, type MatrixMode } from '../src/Microbit3D'
import { UNIT_TIMINGS } from '../src/timings'

const { fontFamily: bodyFont } = loadChakra('normal', { weights: ['600', '700'], subsets: ['latin'] })
const { fontFamily: titleFont } = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] })
const { fontFamily: monoFont } = loadMono('normal', { weights: ['700'], subsets: ['latin'] })

const T = UNIT_TIMINGS.UT2
const [, TURN_2, , TURN_4, TURN_5] = T.turns

const ALERT_FRAME = 72 // Door opens -> > 12 °C -> wall micro:bit v2 flashes X
const HAT_POP_FRAME = 450
const BOARD_OPEN_FRAME = 474
const SCENE_3D_CYCLE_FRAME = 474 // 3D micro:bit + 06-ciclo-programa.svg
const SCENE_ICONS_FRAME = 1058 // TURN_3: Ghost -> Tortoise -> Sad -> No + P0 = 1 + main.ts
const SCENE_ARCH_FRAME = 1780 // TURN_5: 05-arquitectura-detallada-ut2.svg + JSON line
const OUTRO_FRAME = 2085

export function CompositionUT2() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const blinkOn = Math.floor(frame / 7) % 2 === 0

  const isBoardOpen = frame >= BOARD_OPEN_FRAME && frame < OUTRO_FRAME
  const isOutro = frame >= OUTRO_FRAME
  const isAlert = frame >= ALERT_FRAME

  const doorOpen =
    frame < 30
      ? 0
      : frame < 110
        ? interpolate(frame, [30, 82], [0, 0.85], { extrapolateRight: 'clamp' })
        : 0.85
  const tempVal = frame < 55 ? '11,6 °C' : frame < ALERT_FRAME ? '12,0 °C' : '13,2 °C'

  const jorgitoJump =
    isAlert && !isBoardOpen && frame < ALERT_FRAME + 18
      ? -Math.round(Math.sin(((frame - ALERT_FRAME) / 18) * Math.PI) * 34)
      : 0
  const jorgitoLeft = isBoardOpen || isOutro ? 16 : 330
  const jorgitoTop = isBoardOpen || isOutro ? 584 : 536 + jorgitoJump
  const jorgitoSize = isBoardOpen || isOutro ? 244 : 292

  const paquitoEnter = Math.min(1, Math.max(0, (frame - (TURN_2.startFrame - 12)) / 24))
  const paquitoLeft = isBoardOpen || isOutro ? 1626 : Math.round(interpolate(paquitoEnter, [0, 1], [1980, 1290]))
  const paquitoTop = isBoardOpen || isOutro ? 546 : 494
  const paquitoSize = isBoardOpen || isOutro ? 274 : 332
  const showMagicHat = frame >= TURN_2.startFrame && frame < BOARD_OPEN_FRAME

  // 3D BBC micro:bit v2 matrix mode synced to main.ts spoken order
  let matrixMode: MatrixMode = 'ok'
  let iconCaption = 'Vista 3D pixel art (frente y dorso)'
  let p0Active = false
  let usbPulse = false

  if (frame >= SCENE_ICONS_FRAME && frame < SCENE_ICONS_FRAME + 135) {
    matrixMode = 'ghost'
    iconCaption = 'Temp > 12 °C → IconNames.Ghost'
  } else if (frame >= SCENE_ICONS_FRAME + 135 && frame < SCENE_ICONS_FRAME + 275) {
    matrixMode = 'tortoise'
    iconCaption = 'Luz > 50 (prov.) → IconNames.Tortoise'
  } else if (frame >= SCENE_ICONS_FRAME + 275 && frame < SCENE_ICONS_FRAME + 400) {
    matrixMode = 'sad'
    iconCaption = 'Z ±1500 mg → IconNames.Sad'
  } else if (frame >= SCENE_ICONS_FRAME + 400) {
    matrixMode = 'no'
    p0Active = true
    usbPulse = frame >= SCENE_ARCH_FRAME
    iconCaption = 'estado = 1 → P0 = 1 + IconNames.No (X)'
  }

  // Smooth 360° flip to show back sensor (nRF52833), JST battery port, piezo speaker
  let rotY = -0.32
  let rotX = 0.12
  if (frame >= SCENE_3D_CYCLE_FRAME && frame < SCENE_ICONS_FRAME) {
    const spinT = Math.max(0, Math.min(1, (frame - (SCENE_3D_CYCLE_FRAME + 30)) / 120))
    const ease = spinT < 0.5 ? 2 * spinT * spinT : 1 - Math.pow(-2 * spinT + 2, 2) / 2
    rotY = -0.32 + ease * Math.PI * 2
    rotX = 0.1 + Math.sin(spinT * Math.PI) * 0.16
  } else if (frame >= SCENE_ICONS_FRAME) {
    rotY = -0.22 + Math.sin((frame - SCENE_ICONS_FRAME) * 0.04) * 0.14
    rotX = p0Active ? 0.16 : 0.08
  }
  const normRot = ((rotY % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  const showingBack = normRot > Math.PI * 0.52 && normRot < Math.PI * 1.48

  let speaker: 'JORGITO' | 'PAQUITO' = 'JORGITO'
  let subtitle = '¡Uy! Empujé la puerta azul un segundo y la plaquita se puso roja con una equis.'
  if (frame >= TURN_2.startFrame && frame < HAT_POP_FRAME) {
    speaker = 'PAQUITO'
    subtitle = 'En UT2 sumamos una BBC micro:bit v2 en MakeCode (Edge Computing), con carcasa en PLA.'
  } else if (frame >= HAT_POP_FRAME && frame < SCENE_ICONS_FRAME) {
    speaker = 'PAQUITO'
    subtitle = 'Abre USB serie a 115200 baudios, toca 2 veces la melodía inicial y lee cada 2000 ms.'
  } else if (frame >= SCENE_ICONS_FRAME && frame < SCENE_ICONS_FRAME + 400) {
    speaker = 'PAQUITO'
    subtitle = '> 12 °C: Ghost · Luz > 50 (provisional): Tortoise · Eje Z ±1500 mg: Sad.'
  } else if (frame >= SCENE_ICONS_FRAME + 400 && frame < TURN_4.startFrame) {
    speaker = 'PAQUITO'
    subtitle = 'Si cualquiera salta: P0 = 1 e icono general No (X). Si no: P0 = 0 y pantalla limpia.'
  } else if (frame >= TURN_4.startFrame && frame < TURN_5.startFrame) {
    speaker = 'JORGITO'
    subtitle = '¿Y manda un mensaje al ordenador?'
  } else if (frame >= TURN_5.startFrame) {
    speaker = 'PAQUITO'
    subtitle = 'Cada 2 s envía JSON por USB serie. Respuesta instantánea sin Internet.'
  }

  const speaking = T.turns.some((t) => frame >= t.startFrame && frame <= t.endFrame)
  const bgmVolume = speaking ? 0.26 : 0.44

  let boardTitle = 'UT2 · ARRANQUE Y CICLO (2000 ms)'
  let boardBadge = 'assets/diagrams/06-ciclo-programa.svg'
  if (frame >= SCENE_ARCH_FRAME) {
    boardTitle = 'UT2 · ARQUITECTURA EDGE + JSON'
    boardBadge = 'assets/diagrams/05-arquitectura-detallada-ut2.svg'
  } else if (frame >= SCENE_ICONS_FRAME) {
    boardTitle = 'UT2 · LÓGICA REAL DE main.ts'
    boardBadge = showingBack ? 'DORSO: nRF52833 · Altavoz · JST' : 'FRENTE: LEDs 5×5 + Pin P0'
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a120d', overflow: 'hidden' }}>
      <Audio src={staticFile(T.bgmFile)} volume={bgmVolume} />
      {T.turns.map((turn) => (
        <Sequence key={turn.file} from={turn.startFrame} durationInFrames={turn.durationFrames}>
          <Audio src={staticFile(`audio/${turn.file}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={ALERT_FRAME} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx-alert.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={HAT_POP_FRAME} durationInFrames={50}>
        <Audio src={staticFile('audio/sfx-hat-pop.wav')} volume={0.58} />
      </Sequence>
      {[BOARD_OPEN_FRAME + 14, SCENE_ICONS_FRAME + 10, SCENE_ARCH_FRAME + 10].map((sf) => (
        <Sequence key={sf} from={sf} durationInFrames={34}>
          <Audio src={staticFile('audio/sfx-chalk.wav')} volume={0.34} />
        </Sequence>
      ))}

      <CellarBackdrop blinkOn={blinkOn} redWash={isAlert && !isBoardOpen && !isOutro} />

      {!isBoardOpen && !isOutro && (
        <>
          <CellarDoor openProgress={doorOpen} />
          <WallMicrobit2D
            left={1285}
            top={300}
            matrixMode={isAlert ? 'no' : 'ok'}
            blinkOn={blinkOn}
            p0Active={isAlert}
            cableLength={365}
          />
          <div
            style={{
              position: 'absolute',
              left: 48,
              top: 44,
              padding: '8px 18px',
              backgroundColor: 'rgba(33,22,18,0.9)',
              border: '4px solid #8c7660',
              fontFamily: titleFont,
              fontSize: 16,
              color: '#f2ead8',
            }}
          >
            UT2 · micro:bit v2
          </div>
          {frame < TURN_2.startFrame ? (
            <TempHudBadge
              tempLabel={tempVal}
              isAlert={isAlert}
              blinkOn={blinkOn}
              titleFont={titleFont}
              bodyFont={bodyFont}
            />
          ) : (
            <div style={{ position: 'absolute', right: 54, top: 44, width: 510 }}>
              <ReadmeExcerptCard
                sourcePath="ut2-thd-microbit/README.md"
                heading="Qué añadimos en UT2"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                lines={[
                  { label: 'Hardware', text: 'BBC micro:bit v2 (Edge Computing)' },
                  { label: 'Carcasa PLA', text: 'carcasa-base.stl + carcasa-tapa.stl' },
                ]}
              />
            </div>
          )}
        </>
      )}

      {!isOutro && (
        <ChisteraBoard
          frame={frame}
          fps={fps}
          hatPopFrame={HAT_POP_FRAME}
          boardOpenFrame={BOARD_OPEN_FRAME}
          hatOriginX={paquitoLeft + 88}
          hatOriginY={paquitoTop + 168}
          title={boardTitle}
          badgeText={boardBadge}
        >
          {frame < SCENE_ICONS_FRAME && (
            <>
              <div style={{ width: 570, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Microbit3D
                  width={186}
                  height={154}
                  scaleFactor={3}
                  rotationY={rotY}
                  rotationX={rotX}
                  matrixMode={matrixMode}
                  blinkOn={blinkOn}
                  p0Active={p0Active}
                  usbPulse={usbPulse}
                />
                <div
                  style={{
                    fontFamily: monoFont,
                    fontWeight: 700,
                    fontSize: 18,
                    color: '#f2ead8',
                    backgroundColor: 'rgba(0,0,0,0.34)',
                    padding: '6px 14px',
                    borderRadius: 6,
                    textAlign: 'center',
                  }}
                >
                  {showingBack ? 'nRF52833 (Temp) · Altavoz · JST' : 'USB 115200 · Melodía x2 · Ciclo 2000 ms'}
                </div>
              </div>
              <DiagramCard
                file="06-ciclo-programa.svg"
                caption="Ciclo real de main.ts"
                sourceLabel="06-ciclo-programa.svg"
                height={490}
              />
            </>
          )}

          {frame >= SCENE_ICONS_FRAME && frame < SCENE_ARCH_FRAME && (
            <>
              <div style={{ width: 560, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Microbit3D
                  width={184}
                  height={152}
                  scaleFactor={3}
                  rotationY={rotY}
                  rotationX={rotX}
                  matrixMode={matrixMode}
                  blinkOn={blinkOn}
                  p0Active={p0Active}
                  usbPulse={usbPulse}
                />
                <div
                  style={{
                    fontFamily: monoFont,
                    fontWeight: 700,
                    fontSize: 18,
                    color: p0Active ? '#ff9685' : '#f7e6b2',
                    backgroundColor: 'rgba(0,0,0,0.36)',
                    padding: '6px 14px',
                    borderRadius: 6,
                  }}
                >
                  {iconCaption}
                </div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <ReadmeExcerptCard
                  sourcePath="main.ts"
                  heading="Evaluación independiente por sensor"
                  variant="code"
                  fontFamily={bodyFont}
                  monoFamily={monoFont}
                  lines={[
                    { text: 'if (temperatura > 12) showIcon(Ghost)', accent: matrixMode === 'ghost' ? '#ff9685' : undefined },
                    { text: 'if (Luz > 50)         showIcon(Tortoise)', accent: matrixMode === 'tortoise' ? '#f7d174' : undefined },
                    { text: 'if (acc>1500||<-1500) showIcon(Sad)', accent: matrixMode === 'sad' ? '#7cd0ff' : undefined },
                    { text: 'if (estado == 1) { P0=1; showIcon(No) }', accent: p0Active ? '#ff7d6b' : undefined },
                    { text: 'else             { P0=0; clearScreen() }' },
                  ]}
                />
                <ReadmeExcerptCard
                  sourcePath="ut2-thd-microbit/README.md"
                  heading="Calibración y respuesta"
                  fontFamily={bodyFont}
                  monoFamily={monoFont}
                  lines={[
                    { label: 'Luz > 50', text: 'Umbral provisional; calibrar en cámara real.' },
                    { label: 'JSON', text: 'Solo informa alert (0 o 1), sin indicar qué sensor disparó.' },
                  ]}
                />
              </div>
            </>
          )}

          {frame >= SCENE_ARCH_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <DiagramCard
                file="05-arquitectura-detallada-ut2.svg"
                caption="Arquitectura detallada UT2 (Edge Computing sin Internet)"
                sourceLabel="05-arquitectura-detallada-ut2.svg"
                height={420}
              />
              <ReadmeExcerptCard
                sourcePath="main.ts · cada 2000 ms"
                heading="Trama JSON por USB serie (115200 baudios)"
                variant="code"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                lines={[
                  { text: '{"temp":10,"lux":20,"acc":350,"alert":0}', accent: '#8fd0ff' },
                ]}
              />
            </div>
          )}
        </ChisteraBoard>
      )}

      {isOutro && (
        <>
          <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(18,13,10,0.62)' }} />
          <OutroCard
            unitLabel="UT2 · EDGE COMPUTING"
            unitTitle="BBC micro:bit v2 con alerta local y salida JSON"
            urlText="alvaro-varas.github.io/digitalizacion-ut1-pareja04/#/docs/ut2-thd-microbit"
            extraNote="Siguiente paso: UT3 · Web Serial, Chart.js y Supabase"
            titleFont={titleFont}
            bodyFont={bodyFont}
            monoFont={monoFont}
          />
        </>
      )}

      {/* Jorgito */}
      <div
        style={{
          position: 'absolute',
          left: jorgitoLeft + Math.round(jorgitoSize * 0.15),
          top: jorgitoTop + Math.round(jorgitoSize * 0.9),
          width: Math.round(jorgitoSize * 0.72),
          height: 20,
          borderRadius: '50%',
          backgroundColor: 'rgba(20,12,8,0.48)',
        }}
      />
      <Img
        src={staticFile('sprites/cat-curious.png')}
        style={{
          position: 'absolute',
          left: jorgitoLeft,
          top: jorgitoTop,
          width: jorgitoSize,
          height: jorgitoSize,
          imageRendering: 'pixelated',
          transformOrigin: 'center bottom',
          transform: isAlert && !isBoardOpen && !isOutro && frame < ALERT_FRAME + 20 ? 'rotate(-8deg) scale(0.96,1.08)' : 'none',
        }}
      />

      {!isBoardOpen && !isOutro && isAlert && (
        <div
          style={{
            position: 'absolute',
            left: jorgitoLeft + 108,
            top: jorgitoTop - 54,
            width: 66,
            height: 66,
            backgroundColor: '#fbf7ee',
            border: '6px solid #211612',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: titleFont,
            fontSize: 32,
            color: '#d93d2e',
          }}
        >
          !
        </div>
      )}

      {/* Paquito */}
      {frame >= TURN_2.startFrame - 14 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: paquitoLeft + Math.round(paquitoSize * 0.18),
              top: paquitoTop + Math.round(paquitoSize * 0.93),
              width: Math.round(paquitoSize * 0.58),
              height: 20,
              borderRadius: '50%',
              backgroundColor: 'rgba(20,12,8,0.52)',
            }}
          />
          <Img
            src={staticFile(showMagicHat ? 'sprites/mouse-hat-magic.png' : 'sprites/mouse-professor.png')}
            style={{
              position: 'absolute',
              left: paquitoLeft,
              top: paquitoTop,
              width: paquitoSize,
              height: paquitoSize,
              imageRendering: 'pixelated',
            }}
          />
        </>
      )}

      <DialogueBar
        speaker={speaker}
        text={subtitle}
        blinkOn={blinkOn}
        titleFont={titleFont}
        bodyFont={bodyFont}
      />

      <ShutterIntro frame={frame} />
    </AbsoluteFill>
  )
}
