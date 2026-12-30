import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont as loadChakra } from '@remotion/google-fonts/ChakraPetch'
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono'
import { loadFont as loadPressStart } from '@remotion/google-fonts/PressStart2P'
import { CellarDoor } from '../src/components/CellarDoor'
import { ChisteraBoardLab } from '../src/lab/components/ChisteraBoardLab'
import { DiagramCard, ReadmeExcerptCard, type DiagramFocusStep } from '../src/components/RepoEvidence'
import {
  CellarBackdrop,
  DialogueBar,
  OutroCard,
  ShutterIntro,
  TempHudBadge,
} from '../src/components/StageChrome'
import {
  JorgitoActor,
  PaquitoActor,
  getPaquitoWandTip,
  samplePointer,
  sampleWaypoints,
  type PointerCue,
  type Waypoint,
} from '../src/components/StageMotion'
import { WallMicrobit2D } from '../src/components/WallMicrobit2D'
import { Microbit3D, type MatrixMode } from '../src/Microbit3D'
import { getSubtitle } from '../src/subtitles'
import { UNIT_TIMINGS } from '../src/timings'

const { fontFamily: bodyFont } = loadChakra('normal', { weights: ['600', '700'], subsets: ['latin'] })
const { fontFamily: titleFont } = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] })
const { fontFamily: monoFont } = loadMono('normal', { weights: ['700'], subsets: ['latin'] })

const T = UNIT_TIMINGS.UT2
const [, TURN_2] = T.turns

const DOOR_PUSH_FRAME = 52 // "Empujé la puerta azul un segundo..."
const DOOR_OPEN_END = 98
const ALERT_FRAME = 152 // "...la plaquita de la pared se puso roja con una equis."
const HAT_POP_FRAME = 450
const BOARD_OPEN_FRAME = 474
const SCENE_3D_CYCLE_FRAME = 474 // 3D micro:bit + 06-ciclo-programa.svg
const SCENE_ICONS_FRAME = 1058 // TURN_3: Ghost -> Tortoise -> Sad -> No + P0 = 1 + main.ts
const SCENE_ARCH_FRAME = 1780 // TURN_5: 05-arquitectura-detallada-ut2.svg + JSON line
const OUTRO_FRAME = 2085

const JORGITO_WAYPOINTS: Waypoint[] = [
  { frame: 0, x: 350, y: 516, size: 312 },
  { frame: 44, x: 302, y: 516, size: 312 },
  { frame: 88, x: 334, y: 516, size: 312 },
  { frame: 458, x: 334, y: 516, size: 312 },
  { frame: 492, x: 16, y: 620, size: 208 },
  { frame: 2070, x: 16, y: 620, size: 208 },
  { frame: 2102, x: 36, y: 616, size: 208 },
]

const PAQUITO_WAYPOINTS: Waypoint[] = [
  { frame: TURN_2.startFrame - 120, x: 1980, y: 478, size: 348, flipX: false },
  { frame: TURN_2.startFrame - 14, x: 1290, y: 478, size: 348, flipX: false },
  { frame: TURN_2.startFrame + 14, x: 1290, y: 478, size: 348 },
  { frame: 405, x: 1185, y: 486, size: 348 },
  { frame: 445, x: 1290, y: 478, size: 348 },
  { frame: 492, x: 1684, y: 540, size: 232 },
  { frame: 800, x: 1686, y: 490, size: 232 },
  { frame: 1058, x: 1684, y: 582, size: 232 },
  { frame: 1460, x: 1686, y: 520, size: 232 },
  { frame: 1780, x: 1684, y: 572, size: 232 },
  { frame: 2085, x: 1676, y: 568, size: 232 },
]

const PAQUITO_POINTERS: PointerCue[] = [
  // Cellar: point to the wall micro:bit v2 glowing red with X
  { startFrame: 290, endFrame: 432, x: 1380, y: 372, label: 'micro:bit v2 (Edge)', color: '#e05a47' },
  // Board 1: 3D micro:bit back/front -> 06-ciclo-programa.svg steps
  { startFrame: 525, endFrame: 678, x: 545, y: 425, label: 'Hardware nRF52833', color: '#7cd0ff' },
  { startFrame: 680, endFrame: 804, x: 1210, y: 425, label: 'USB 115200 baudios', color: '#69b3d6' },
  { startFrame: 805, endFrame: 914, x: 1210, y: 435, label: 'Melodía ×2', color: '#e8b948' },
  { startFrame: 915, endFrame: 1050, x: 1220, y: 455, label: 'Ciclo cada 2000 ms', color: '#78c996' },
  // Board 2: main.ts lines + 3D LED matrix
  { startFrame: 1070, endFrame: 1192, x: 1095, y: 266, label: '> 12 °C → Ghost', color: '#ff9685' },
  { startFrame: 1193, endFrame: 1332, x: 1095, y: 306, label: 'Luz > 50 → Tortoise', color: '#f7d174' },
  { startFrame: 1333, endFrame: 1457, x: 1095, y: 346, label: 'Z ±1500 mg → Sad', color: '#7cd0ff' },
  { startFrame: 1458, endFrame: 1620, x: 560, y: 410, label: 'P0 = 1 + Icono No', color: '#ff7d6b' },
  { startFrame: 1621, endFrame: 1765, x: 1095, y: 425, label: 'Sin alerta → P0 = 0', color: '#78c996' },
  // Board 3: 05-arquitectura-detallada-ut2.svg + JSON line
  { startFrame: 1795, endFrame: 1874, x: 870, y: 390, label: 'Sensores → micro:bit', color: '#69b3d6' },
  { startFrame: 1875, endFrame: 1974, x: 1040, y: 385, label: 'Alerta local sin red', color: '#e05a47' },
  { startFrame: 1975, endFrame: 2075, x: 960, y: 695, label: 'JSON cada 2000 ms', color: '#8fd0ff' },
]

const DIAGRAM_CYCLE_STEPS: DiagramFocusStep[] = [
  { startFrame: 474, endFrame: 679, cx: 0.5, cy: 0.5, zoom: 1.0, label: 'Ciclo completo', color: '#3e667a' },
  { startFrame: 680, endFrame: 804, cx: 0.5, cy: 0.23, zoom: 1.85, boxW: 0.62, boxH: 0.22, label: '1 · USB 115200', color: '#69b3d6' },
  { startFrame: 805, endFrame: 914, cx: 0.5, cy: 0.37, zoom: 1.85, boxW: 0.62, boxH: 0.16, label: '2 · Melodía ×2', color: '#e8b948' },
  { startFrame: 915, endFrame: 1058, cx: 0.52, cy: 0.67, zoom: 1.56, boxW: 0.82, boxH: 0.38, label: '3 · Bucle 2000 ms', color: '#78c996' },
]

const DIAGRAM_ARCH_UT2_STEPS: DiagramFocusStep[] = [
  { startFrame: 1780, endFrame: 1874, cx: 0.27, cy: 0.42, zoom: 1.56, boxW: 0.46, boxH: 0.54, label: '1 · Lectura Edge', color: '#69b3d6' },
  { startFrame: 1875, endFrame: 1974, cx: 0.74, cy: 0.4, zoom: 1.56, boxW: 0.46, boxH: 0.56, label: '2 · Decisión local', color: '#e05a47' },
  { startFrame: 1975, endFrame: 2085, cx: 0.5, cy: 0.8, zoom: 1.65, boxW: 0.54, boxH: 0.26, label: '3 · JSON por USB', color: '#e8b948' },
]

export function CompositionUT2() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const blinkOn = Math.floor(frame / 7) % 2 === 0

  const isBoardOpen = frame >= BOARD_OPEN_FRAME && frame < OUTRO_FRAME
  const isOutro = frame >= OUTRO_FRAME
  const isAlert = frame >= ALERT_FRAME
  const alertReaction = isAlert && frame < ALERT_FRAME + 75

  const doorOpen = interpolate(frame, [DOOR_PUSH_FRAME, DOOR_OPEN_END], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const cellarFade = interpolate(frame, [BOARD_OPEN_FRAME, BOARD_OPEN_FRAME + 16], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const showCellarUi = !isOutro && frame < BOARD_OPEN_FRAME + 16
  const tempVal = frame < 55 ? '11,6 °C' : frame < ALERT_FRAME ? '12,0 °C' : '13,2 °C'
  const tempRatio = frame < 55 ? 0.48 : frame < ALERT_FRAME ? 0.68 : 0.96

  const jorgitoJump =
    isAlert && !isBoardOpen && frame < ALERT_FRAME + 18
      ? -Math.round(Math.sin(((frame - ALERT_FRAME) / 18) * Math.PI) * 34)
      : 0
  const jorgitoExtraTransform =
    isAlert && !isBoardOpen && !isOutro && frame < ALERT_FRAME + 20
      ? 'rotate(-8deg) scale(0.96,1.08)'
      : undefined

  const jorgito = sampleWaypoints(frame, JORGITO_WAYPOINTS)
  const paquito = sampleWaypoints(frame, PAQUITO_WAYPOINTS)
  const activePointerCue =
    PAQUITO_POINTERS.find((c) => frame >= c.startFrame && frame <= c.endFrame) ?? null
  const wandTip = getPaquitoWandTip({
    x: paquito.x,
    y: paquito.y,
    size: paquito.size,
    flipX: paquito.flipX,
    pointTarget:
      !paquito.isWalking && activePointerCue
        ? { x: activePointerCue.x, y: activePointerCue.y }
        : null,
  })
  const pointer = samplePointer(frame, PAQUITO_POINTERS, wandTip)
  const showMagicHat = frame >= HAT_POP_FRAME - 38 && frame < BOARD_OPEN_FRAME

  // 3D BBC micro:bit v2 matrix mode synced to main.ts spoken order
  let matrixMode: MatrixMode = 'ok'
  let iconCaption = 'Vista 3D pixel art (frente y dorso)'
  let p0Active = false
  let usbPulse = false
  let mainTsActiveLine = -1

  if (frame >= SCENE_ICONS_FRAME && frame < SCENE_ICONS_FRAME + 135) {
    matrixMode = 'ghost'
    iconCaption = 'Temp > 12 °C → IconNames.Ghost'
    mainTsActiveLine = 0
  } else if (frame >= SCENE_ICONS_FRAME + 135 && frame < SCENE_ICONS_FRAME + 275) {
    matrixMode = 'tortoise'
    iconCaption = 'Luz > 50 (prov.) → IconNames.Tortoise'
    mainTsActiveLine = 1
  } else if (frame >= SCENE_ICONS_FRAME + 275 && frame < SCENE_ICONS_FRAME + 400) {
    matrixMode = 'sad'
    iconCaption = 'Z ±1500 mg → IconNames.Sad'
    mainTsActiveLine = 2
  } else if (frame >= SCENE_ICONS_FRAME + 400 && frame < SCENE_ICONS_FRAME + 562) {
    matrixMode = 'no'
    p0Active = true
    iconCaption = 'estado = 1 → P0 = 1 + IconNames.No (X)'
    mainTsActiveLine = 3
  } else if (frame >= SCENE_ICONS_FRAME + 562) {
    matrixMode = 'no'
    p0Active = true
    usbPulse = frame >= SCENE_ARCH_FRAME
    iconCaption = 'else → P0 = 0 + clearScreen()'
    mainTsActiveLine = frame >= SCENE_ARCH_FRAME ? -1 : 4
  }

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

  const { speaker, text: subtitle } = getSubtitle('UT2', frame)
  const speakingTurn = T.turns.find((t) => frame >= t.startFrame && frame <= t.endFrame)
  const bgmVolume = speakingTurn ? 0.26 : 0.44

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

      <CellarBackdrop
        blinkOn={blinkOn}
        redWash={alertReaction && !isBoardOpen && !isOutro}
        frame={frame}
      />

      {showCellarUi && (
        <div style={{ position: 'absolute', inset: 0, opacity: cellarFade, pointerEvents: 'none' }}>
          <CellarDoor openProgress={doorOpen} frame={frame} />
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
              frame={frame}
              tempRatio={tempRatio}
            />
          ) : (
            <div style={{ position: 'absolute', right: 54, top: 44, width: 510 }}>
              <ReadmeExcerptCard
                sourcePath="ut2-thd-microbit/README.md"
                heading="Qué añadimos en UT2"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={TURN_2.startFrame}
                activeLineIndex={frame >= 360 ? 1 : 0}
                lines={[
                  { label: 'Hardware', text: 'BBC micro:bit v2 (Edge Computing)' },
                  { label: 'Carcasa PLA', text: 'carcasa-base.stl + carcasa-tapa.stl' },
                ]}
              />
            </div>
          )}
        </div>
      )}

      {!isOutro && (
        <ChisteraBoardLab
          frame={frame}
          fps={fps}
          hatPopFrame={HAT_POP_FRAME}
          boardOpenFrame={BOARD_OPEN_FRAME}
          hatOriginX={paquito.x + 36}
          hatOriginY={paquito.y + 174}
          title={boardTitle}
          badgeText={boardBadge}
        >
          {frame < SCENE_ICONS_FRAME && (
            <>
              <div style={{ width: 500, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Microbit3D
                  width={168}
                  height={148}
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
                    fontSize: 17,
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
                height={510}
                frame={frame}
                enterFrame={BOARD_OPEN_FRAME}
                focusSteps={DIAGRAM_CYCLE_STEPS}
                viewportWidth={800}
              />
            </>
          )}

          {frame >= SCENE_ICONS_FRAME && frame < SCENE_ARCH_FRAME && (
            <>
              <div style={{ width: 540, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Microbit3D
                  width={180}
                  height={150}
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
                  frame={frame}
                  enterFrame={SCENE_ICONS_FRAME}
                  activeLineIndex={mainTsActiveLine}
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
                  frame={frame}
                  enterFrame={SCENE_ICONS_FRAME + 8}
                  activeLineIndex={matrixMode === 'tortoise' ? 0 : p0Active ? 1 : -1}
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
                height={430}
                frame={frame}
                enterFrame={SCENE_ARCH_FRAME}
                focusSteps={DIAGRAM_ARCH_UT2_STEPS}
                viewportWidth={1330}
              />
              <ReadmeExcerptCard
                sourcePath="main.ts · cada 2000 ms"
                heading="Trama JSON por USB serie (115200 baudios)"
                variant="code"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={SCENE_ARCH_FRAME + 10}
                activeLineIndex={frame >= 1975 ? 0 : -1}
                lines={[
                  { text: '{"temp":10,"lux":20,"acc":350,"alert":0}', accent: '#8fd0ff' },
                ]}
              />
            </div>
          )}
        </ChisteraBoardLab>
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
            frame={frame}
            enterFrame={OUTRO_FRAME}
          />
        </>
      )}

      <JorgitoActor
        frame={frame}
        fps={fps}
        x={jorgito.x}
        y={jorgito.y + jorgitoJump}
        size={jorgito.size}
        isWalking={jorgito.isWalking}
        isSpeaking={speakingTurn?.speaker === 'JORGITO'}
        isPushingDoor={frame >= 40 && frame <= 78}
        isHappy={isOutro}
        extraTransform={isBoardOpen || isOutro ? undefined : jorgitoExtraTransform}
        titleFont={titleFont}
        bubble={
          !isBoardOpen && !isOutro && alertReaction
            ? {
                text: '!',
                color: '#d93d2e',
                startFrame: ALERT_FRAME,
                endFrame: ALERT_FRAME + 75,
              }
            : null
        }
      />

      {frame >= PAQUITO_WAYPOINTS[0].frame && (
        <PaquitoActor
          frame={frame}
          fps={fps}
          x={paquito.x}
          y={paquito.y}
          size={paquito.size}
          flipX={paquito.flipX}
          isWalking={paquito.isWalking}
          isSpeaking={speakingTurn?.speaker === 'PAQUITO'}
          hasMagicHat={showMagicHat}
          isThinking={!paquito.isWalking && !pointer && speakingTurn?.speaker === 'JORGITO'}
          isWaving={isOutro && speakingTurn?.speaker !== 'PAQUITO'}
          pointer={pointer}
          fontFamily={bodyFont}
        />
      )}

      <DialogueBar
        speaker={speaker}
        text={subtitle}
        blinkOn={blinkOn}
        titleFont={titleFont}
        bodyFont={bodyFont}
        frame={frame}
      />

      <ShutterIntro frame={frame} />
    </AbsoluteFill>
  )
}
