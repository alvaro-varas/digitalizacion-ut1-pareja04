import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont as loadChakra } from '@remotion/google-fonts/ChakraPetch'
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono'
import { loadFont as loadPressStart } from '@remotion/google-fonts/PressStart2P'
import { CellarDoor } from '../../components/CellarDoor'
import { DiagramCard, ReadmeExcerptCard, type DiagramFocusStep } from '../../components/RepoEvidence'
import {
  CellarBackdrop,
  DialogueBar,
  OutroCard,
  ShutterIntro,
  TempHudBadge,
} from '../../components/StageChrome'
import {
  JorgitoActor,
  PaquitoActor,
  getPaquitoWandTip,
  samplePointer,
  sampleWaypoints,
  type PointerCue,
  type Waypoint,
} from '../../components/StageMotion'
import { WallMicrobit2D } from '../../components/WallMicrobit2D'
import { ChapterStamp, type ChapterCue } from '../components/ChapterStamp'
import { ChisteraBoardLab } from '../components/ChisteraBoardLab'
import { FlowStrip } from '../components/FlowStrip'
import { PixelCamera, computePixelCamera } from '../components/PixelCamera'
import { UT1_LAB_TIMINGS, getUT1LabSubtitle } from './timingsLab'

const { fontFamily: bodyFont } = loadChakra('normal', { weights: ['600', '700'], subsets: ['latin'] })
const { fontFamily: titleFont } = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] })
const { fontFamily: monoFont } = loadMono('normal', { weights: ['700'], subsets: ['latin'] })

const T = UT1_LAB_TIMINGS
const [, TURN_2A, TURN_2B, TURN_3] = T.turns
const M = T.markers

// Phase 1 (frames 6-52): Jorgito pushes the left cold-room door open from outside and enters
const JORGITO_DOOR_OPEN_START = 6
const JORGITO_DOOR_OPEN_END = 22
const JORGITO_DOOR_CLOSE_START = 34
const JORGITO_DOOR_CLOSE_END = 52

// Phase 2: Paquito re-opens the door during Turn 2B to show "el entorno OT, la cámara física"
const DOOR_OPEN_START = M.doorOtStartFrame
const DOOR_OPEN_END = M.doorOtStartFrame + 70
const HAT_POP_FRAME = M.hatPopFrame
const BOARD_OPEN_FRAME = M.boardOpenFrame
const TEMP_ALERT_FRAME = M.tempAlertFrame
const SCENE_THRESHOLDS_FRAME = M.thresholdsFrame
const SCENE_EVOLUTION_FRAME = M.evolutionFrame
const OUTRO_FRAME = M.outroFrame

const KPI_ACTIVATE_FRAMES: [number, number, number] = M.kpiFrames

const CHAPTER_CUES: ChapterCue[] = [
  { label: 'GANCHO', startFrame: 14, endFrame: 59, color: '#e8c872' },
  { label: 'ANTES', startFrame: TURN_2A.startFrame, endFrame: TURN_2A.startFrame + 45, color: '#e05a47' },
  { label: 'IT / OT', startFrame: BOARD_OPEN_FRAME, endFrame: BOARD_OPEN_FRAME + 45, color: '#3e667a' },
  { label: 'UMBRALES', startFrame: SCENE_THRESHOLDS_FRAME, endFrame: SCENE_THRESHOLDS_FRAME + 45, color: '#e8b948' },
  { label: 'EVOLUCIÓN', startFrame: SCENE_EVOLUTION_FRAME, endFrame: SCENE_EVOLUTION_FRAME + 45, color: '#497a5e' },
  { label: 'CIERRE', startFrame: OUTRO_FRAME, endFrame: OUTRO_FRAME + 45, color: '#7a5a8c' },
]

const JORGITO_WAYPOINTS: Waypoint[] = [
  // Enters from outside through the left cold-room doorway (x = 81..309), facing right
  { frame: 0, x: 18, y: 518, size: 312, flipX: false },
  { frame: 8, x: 18, y: 518, size: 312, flipX: false },
  { frame: 20, x: 165, y: 518, size: 312, flipX: false },
  { frame: 44, x: 345, y: 518, size: 312, flipX: false },
  { frame: BOARD_OPEN_FRAME - 16, x: 345, y: 518, size: 312, flipX: false },
  { frame: BOARD_OPEN_FRAME + 16, x: 16, y: 620, size: 208, flipX: false },
  { frame: OUTRO_FRAME - 15, x: 16, y: 620, size: 208, flipX: false },
  { frame: OUTRO_FRAME + 17, x: 36, y: 616, size: 208, flipX: false },
]

const PAQUITO_WAYPOINTS: Waypoint[] = [
  { frame: 120, x: 1980, y: 478, size: 348, flipX: false },
  { frame: TURN_2A.startFrame - 14, x: 1290, y: 478, size: 348, flipX: false },
  { frame: TURN_2A.startFrame + 16, x: 1290, y: 478, size: 348 },
  { frame: TEMP_ALERT_FRAME + 30, x: 1230, y: 486, size: 348 },
  { frame: DOOR_OPEN_START, x: 1030, y: 492, size: 348 },
  { frame: HAT_POP_FRAME - 6, x: 1290, y: 478, size: 348 },
  { frame: BOARD_OPEN_FRAME + 16, x: 1684, y: 540, size: 232 },
  { frame: TURN_3.startFrame, x: 1686, y: 588, size: 232 },
  { frame: KPI_ACTIVATE_FRAMES[1] + 40, x: 1682, y: 528, size: 232 },
  { frame: SCENE_EVOLUTION_FRAME + 6, x: 1686, y: 582, size: 232 },
  { frame: OUTRO_FRAME, x: 1676, y: 568, size: 232 },
]

const PAQUITO_POINTERS: PointerCue[] = [
  // Cellar: point to wall micro:bit / thermal condition, then to the opening cold-room door (OT)
  { startFrame: TEMP_ALERT_FRAME + 8, endFrame: DOOR_OPEN_START - 12, x: 1380, y: 372, label: 'Sensor OT · 12,8 °C', color: '#e05a47' },
  { startFrame: DOOR_OPEN_START + 7, endFrame: HAT_POP_FRAME - 18, x: 210, y: 570, label: 'Entorno OT · Cámara', color: '#69b3d6' },
  // Board 1 (03-arquitectura-it-ot.svg): OT side -> micro:bit -> IT side
  { startFrame: BOARD_OPEN_FRAME + 42, endFrame: TURN_3.startFrame - 8, x: 805, y: 465, label: 'Entorno OT · Cámara física', color: '#69b3d6' },
  { startFrame: TURN_3.startFrame - 7, endFrame: SCENE_THRESHOLDS_FRAME - 5, x: 1125, y: 455, label: 'Entorno IT · Datos', color: '#e8b948' },
  // Board 2 (3 KPI thresholds) — target lower frame below card text to keep notes unobstructed
  { startFrame: KPI_ACTIVATE_FRAMES[0], endFrame: KPI_ACTIVATE_FRAMES[1] - 1, x: 510, y: 638, label: 'Temperatura > 12 °C', color: '#e05a47' },
  { startFrame: KPI_ACTIVATE_FRAMES[1], endFrame: KPI_ACTIVATE_FRAMES[2] - 1, x: 960, y: 638, label: 'Luz > 50', color: '#e8b948' },
  { startFrame: KPI_ACTIVATE_FRAMES[2], endFrame: SCENE_EVOLUTION_FRAME - 4, x: 1410, y: 638, label: 'Aceleración Z ±1500 mg', color: '#69b3d6' },
  // Board 3 (01-evolucion-proyecto.svg)
  { startFrame: SCENE_EVOLUTION_FRAME + 10, endFrame: SCENE_EVOLUTION_FRAME + 46, x: 770, y: 380, label: 'UT1 · Base IT/OT', color: '#e8b948' },
  { startFrame: SCENE_EVOLUTION_FRAME + 47, endFrame: OUTRO_FRAME - 5, x: 1165, y: 380, label: 'UT2 → UT3 · Evolución', color: '#78c996' },
]

const DIAGRAM_IT_OT_STEPS: DiagramFocusStep[] = [
  { startFrame: BOARD_OPEN_FRAME, endFrame: BOARD_OPEN_FRAME + 41, cx: 0.5, cy: 0.5, zoom: 1.0, label: 'Vista general IT / OT', color: '#3e667a' },
  { startFrame: BOARD_OPEN_FRAME + 42, endFrame: TURN_3.startFrame - 8, cx: 0.25, cy: 0.56, zoom: 1.56, boxW: 0.36, boxH: 0.56, label: '1 · Entorno OT (cámara)', color: '#69b3d6' },
  { startFrame: TURN_3.startFrame - 7, endFrame: SCENE_THRESHOLDS_FRAME, cx: 0.72, cy: 0.54, zoom: 1.56, boxW: 0.44, boxH: 0.56, label: '2 · micro:bit → Entorno IT', color: '#e8b948' },
]

const DIAGRAM_EVO_STEPS: DiagramFocusStep[] = [
  { startFrame: SCENE_EVOLUTION_FRAME, endFrame: SCENE_EVOLUTION_FRAME + 46, cx: 0.24, cy: 0.58, zoom: 1.48, boxW: 0.32, boxH: 0.48, label: 'UT1 · Análisis', color: '#e8b948' },
  { startFrame: SCENE_EVOLUTION_FRAME + 47, endFrame: OUTRO_FRAME - 20, cx: 0.72, cy: 0.58, zoom: 1.45, boxW: 0.46, boxH: 0.48, label: 'UT2 y UT3 · Evolución', color: '#78c996' },
  { startFrame: OUTRO_FRAME - 19, endFrame: OUTRO_FRAME, cx: 0.5, cy: 0.52, zoom: 1.0, label: 'Hoja de ruta completa', color: '#3e667a' },
]

export function CompositionUT1Lab() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const blinkOn = Math.floor(frame / 8) % 2 === 0

  const isBoardOpen = frame >= BOARD_OPEN_FRAME && frame < OUTRO_FRAME
  const isOutro = frame >= OUTRO_FRAME
  const entryDoorOpen = interpolate(frame, [JORGITO_DOOR_OPEN_START, JORGITO_DOOR_OPEN_END], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const entryDoorClose = interpolate(frame, [JORGITO_DOOR_CLOSE_START, JORGITO_DOOR_CLOSE_END], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const entryDoorProgress = frame < JORGITO_DOOR_CLOSE_START ? entryDoorOpen : entryDoorClose
  const otExplainDoorOpen = interpolate(frame, [DOOR_OPEN_START, DOOR_OPEN_END], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const doorProgress = Math.max(entryDoorProgress, otExplainDoorOpen)

  // Exact door-leaf right edge matching CellarDoor.tsx so Jorgito emerges cleanly behind the swinging door
  const doorBase = Math.max(0, Math.min(1, doorProgress))
  const doorEased = doorBase * doorBase * (3 - 2 * doorBase)
  const doorSway = doorBase > 0.25 ? Math.sin(frame * 0.08) * 0.014 * doorBase : 0
  const doorClamped = Math.max(0, Math.min(1, doorEased + doorSway))
  const doorStep = Math.round(doorClamped * 32)
  const doorLeafW =
    doorStep <= 0 ? 76 : Math.max(10, Math.round(76 * Math.cos(((doorStep / 32) * 82 * Math.PI) / 180)))
  const doorwayClipLeft = (27 + doorLeafW) * 3

  const cellarFade = interpolate(frame, [BOARD_OPEN_FRAME, BOARD_OPEN_FRAME + 16], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const showCellarUi = !isOutro && frame < BOARD_OPEN_FRAME + 16
  const isTempAlert = frame >= TEMP_ALERT_FRAME && frame < BOARD_OPEN_FRAME
  const tempVal = frame < 240 ? '11,5 °C' : frame < TEMP_ALERT_FRAME ? '12,0 °C' : '12,8 °C'
  const tempRatio = frame < 240 ? 0.46 : frame < TEMP_ALERT_FRAME ? 0.68 : 0.94

  const camera = computePixelCamera({
    frame,
    boardOpenFrame: BOARD_OPEN_FRAME,
    alertStart: TEMP_ALERT_FRAME,
    alertEnd: TEMP_ALERT_FRAME + 47,
    focusX: 990,
    focusY: 420,
    zoomScale: 4 / 3,
  })

  const jorgitoBase = sampleWaypoints(frame, JORGITO_WAYPOINTS)
  // Alert reaction hop: up to 18px in 3px steps over 12 frames at alert onset
  const alertHop =
    frame >= TEMP_ALERT_FRAME && frame <= TEMP_ALERT_FRAME + 12
      ? Math.round((Math.sin(((frame - TEMP_ALERT_FRAME) / 12) * Math.PI) * 18) / 3) * 3
      : 0
  const jorgito = { ...jorgitoBase, y: jorgitoBase.y - alertHop }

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

  const { speaker, text: subtitle } = getUT1LabSubtitle(frame)
  const speakingTurn = T.turns.find((t) => frame >= t.startFrame && frame <= t.endFrame)
  const bgmVolume = speakingTurn ? 0.27 : 0.44

  let boardTitle = 'UT1 · ANÁLISIS IT / OT'
  let boardBadge = 'assets/diagrams/03-arquitectura-it-ot.svg'
  if (frame >= SCENE_EVOLUTION_FRAME) {
    boardTitle = 'UT1 → UT2 → UT3 · EVOLUCIÓN'
    boardBadge = 'assets/diagrams/01-evolucion-proyecto.svg'
  } else if (frame >= SCENE_THRESHOLDS_FRAME) {
    boardTitle = 'UT1 · UMBRALES INICIALES'
    boardBadge = 'ut1-it-ot/README.md'
  }

  const activeThresholdIdx =
    frame >= KPI_ACTIVATE_FRAMES[0] && frame < KPI_ACTIVATE_FRAMES[1]
      ? 0
      : frame >= KPI_ACTIVATE_FRAMES[1] && frame < KPI_ACTIVATE_FRAMES[2]
        ? 1
        : frame >= KPI_ACTIVATE_FRAMES[2] && frame < SCENE_EVOLUTION_FRAME
          ? 2
          : -1

  const jorgitoBubble =
    !isBoardOpen && !isOutro
      ? frame >= TEMP_ALERT_FRAME && frame <= TEMP_ALERT_FRAME + 60
        ? {
            text: '!',
            color: '#e05a47',
            startFrame: TEMP_ALERT_FRAME,
            endFrame: TEMP_ALERT_FRAME + 60,
          }
        : {
            text: '?',
            color: '#3e667a',
            startFrame: 48,
            endFrame: 252,
          }
      : null

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a120d', overflow: 'hidden' }}>
      <Audio src={staticFile(T.bgmFile)} volume={bgmVolume} />
      {T.turns.map((turn) => (
        <Sequence key={turn.file} from={turn.startFrame} durationInFrames={turn.durationFrames}>
          <Audio src={staticFile(`audio/lab/${turn.file}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={TEMP_ALERT_FRAME} durationInFrames={36}>
        <Audio src={staticFile('audio/sfx-alert.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={HAT_POP_FRAME} durationInFrames={50}>
        <Audio src={staticFile('audio/sfx-hat-pop.wav')} volume={0.58} />
      </Sequence>
      {[BOARD_OPEN_FRAME + 14, SCENE_THRESHOLDS_FRAME + 8, SCENE_EVOLUTION_FRAME + 8].map((sf) => (
        <Sequence key={sf} from={sf} durationInFrames={34}>
          <Audio src={staticFile('audio/sfx-chalk.wav')} volume={0.34} />
        </Sequence>
      ))}

      {/* Camera group A: cellar backdrop + physical props (door & wall micro:bit) */}
      <PixelCamera transform={camera}>
        <CellarBackdrop
          blinkOn={blinkOn}
          redWash={isTempAlert && !isBoardOpen && !isOutro}
          frame={frame}
        />

        {showCellarUi && (
          <div style={{ position: 'absolute', inset: 0, opacity: cellarFade, pointerEvents: 'none' }}>
            <CellarDoor openProgress={doorProgress} frame={frame} />

            <WallMicrobit2D
              left={1285}
              top={300}
              matrixMode={isTempAlert ? 'no' : 'ok'}
              blinkOn={blinkOn}
              p0Active={isTempAlert}
              cableLength={365}
            />
          </div>
        )}
      </PixelCamera>

      {/* Unwrapped cellar HUD: unit badge, temp HUD, ANTES excerpt card, and early IT/OT diagram preview */}
      {showCellarUi && (
        <div style={{ position: 'absolute', inset: 0, opacity: cellarFade, pointerEvents: 'none' }}>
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
            UT1 · IT / OT
          </div>

          {frame < TURN_2A.startFrame ? (
            <TempHudBadge
              tempLabel={tempVal}
              isAlert={isTempAlert}
              blinkOn={blinkOn}
              titleFont={titleFont}
              bodyFont={bodyFont}
              frame={frame}
              tempRatio={tempRatio}
            />
          ) : frame < TURN_2B.startFrame ? (
            <div style={{ position: 'absolute', right: 54, top: 44, width: 600 }}>
              <ReadmeExcerptCard
                sourcePath="ut1-it-ot/README.md"
                heading="ANTES: supervisión manual"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={TURN_2A.startFrame}
                activeLineIndex={frame >= TEMP_ALERT_FRAME ? 1 : 0}
                lines={[
                  { label: 'Empresa', text: 'Quesería Artesanal Montes de Zamora S.L.' },
                  { label: 'Riesgo', text: 'Dificulta detectar a tiempo calor, luz o golpes.', accent: '#a83428' },
                ]}
              />
            </div>
          ) : (
            <div style={{ position: 'absolute', right: 54, top: 36, width: 560 }}>
              <DiagramCard
                file="03-arquitectura-it-ot.svg"
                caption="Vista previa IT / OT"
                sourceLabel="03-arquitectura-it-ot.svg"
                height={150}
                frame={frame}
                enterFrame={TURN_2B.startFrame}
                viewportWidth={540}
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
          {frame < SCENE_THRESHOLDS_FRAME && (
            <DiagramCard
              file="03-arquitectura-it-ot.svg"
              caption="Arquitectura IT/OT real del proyecto"
              sourceLabel="03-arquitectura-it-ot.svg"
              height={515}
              frame={frame}
              enterFrame={BOARD_OPEN_FRAME}
              focusSteps={DIAGRAM_IT_OT_STEPS}
              viewportWidth={1330}
            />
          )}

          {frame >= SCENE_THRESHOLDS_FRAME && frame < SCENE_EVOLUTION_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <ReadmeExcerptCard
                sourcePath="ut1-it-ot/README.md"
                heading="Umbrales iniciales acordados para la cámara OT"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={SCENE_THRESHOLDS_FRAME}
                activeLineIndex={activeThresholdIdx}
                lines={[
                  { label: 'Temperatura', text: '> 12 °C (posible condición térmica desfavorable)', accent: '#a83428' },
                  { label: 'Luz', text: '> 50 (posible apertura o entrada de luz)', accent: '#8f6218' },
                  { label: 'Aceleración Z', text: '> 1500 mg o < -1500 mg (movimiento o golpe anómalo)', accent: '#30576b' },
                ]}
              />
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 18,
                }}
              >
                {[
                  { title: 'TEMPERATURA', val: '> 12 °C', note: 'Evitar deterioro térmico', color: '#e05a47' },
                  { title: 'LUZ', val: '> 50', note: 'Detectar puerta abierta', color: '#e8b948' },
                  { title: 'EJE Z', val: '±1500 mg', note: 'Golpes o sacudidas', color: '#69b3d6' },
                ].map((kpi, idx) => {
                  const activateAt = KPI_ACTIVATE_FRAMES[idx]
                  const isVisible = frame >= activateAt
                  const pop = isVisible
                    ? spring({
                        frame: frame - activateAt,
                        fps,
                        config: { damping: 14, stiffness: 150, mass: 0.75 },
                      })
                    : 0
                  const isActive = activeThresholdIdx === idx
                  return (
                    <div
                      key={kpi.title}
                      style={{
                        backgroundColor: isActive ? 'rgba(0,0,0,0.46)' : 'rgba(0,0,0,0.28)',
                        border: `5px solid ${kpi.color}`,
                        borderRadius: 10,
                        padding: '22px 18px',
                        textAlign: 'center',
                        transform: `scale(${(pop * (isActive ? 1.04 : 0.98)).toFixed(4)})`,
                        boxShadow: isActive ? `0 0 24px ${kpi.color}55` : 'none',
                        opacity: pop,
                      }}
                    >
                      <div style={{ fontFamily: titleFont, fontSize: 16, color: kpi.color }}>{kpi.title}</div>
                      <div
                        style={{
                          marginTop: 14,
                          fontFamily: bodyFont,
                          fontWeight: 700,
                          fontSize: 48,
                          color: '#fbf7ee',
                        }}
                      >
                        {kpi.val}
                      </div>
                      <div style={{ marginTop: 8, fontFamily: bodyFont, fontWeight: 600, fontSize: 22, color: '#d8e3da' }}>
                        {kpi.note}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {frame >= SCENE_EVOLUTION_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <DiagramCard
                file="01-evolucion-proyecto.svg"
                caption="Hoja de ruta verificada: de UT1 a UT3"
                sourceLabel="01-evolucion-proyecto.svg"
                height={405}
                frame={frame}
                enterFrame={SCENE_EVOLUTION_FRAME}
                focusSteps={DIAGRAM_EVO_STEPS}
                viewportWidth={1330}
              />
              <ReadmeExcerptCard
                sourcePath="README.md"
                heading="Por qué importa empezar por IT/OT"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={SCENE_EVOLUTION_FRAME + 10}
                activeLineIndex={0}
                lines={[
                  { text: 'Define qué variables vigilar en la cámara antes de programar micro:bit (UT2) y nube (UT3).' },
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
            unitLabel="UT1 · ANÁLISIS IT / OT"
            unitTitle="Base técnica de la cámara de maduración"
            urlText="alvaro-varas.github.io/digitalizacion-ut1-pareja04/#/docs/ut1-it-ot"
            extraNote="Siguiente paso: UT2 · Control inteligente con BBC micro:bit v2"
            titleFont={titleFont}
            bodyFont={bodyFont}
            monoFont={monoFont}
            frame={frame}
            enterFrame={OUTRO_FRAME}
          />
          <FlowStrip
            frame={frame}
            enterFrame={OUTRO_FRAME + 8}
            titleFont={titleFont}
            bodyFont={bodyFont}
          />
        </>
      )}

      {/* Camera group B: actors above the board, using the exact same camera transform */}
      <PixelCamera transform={camera}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            clipPath: frame < JORGITO_DOOR_CLOSE_END ? `inset(0px 0px 0px ${doorwayClipLeft}px)` : undefined,
          }}
        >
          <JorgitoActor
            frame={frame}
            fps={fps}
            x={jorgito.x}
            y={jorgito.y}
            size={jorgito.size}
            flipX={jorgito.flipX}
            isWalking={jorgito.isWalking}
            isSpeaking={speakingTurn?.speaker === 'JORGITO'}
            isPushingDoor={frame >= JORGITO_DOOR_OPEN_START && frame <= JORGITO_DOOR_OPEN_END + 2}
            isCurious={!isBoardOpen && !isOutro && frame >= 245 && frame < 340}
            isHappy={isOutro}
            titleFont={titleFont}
            bubble={jorgitoBubble}
          />
        </div>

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
            stateStartFrame={showMagicHat ? HAT_POP_FRAME - 38 : undefined}
            pointer={pointer}
            fontFamily={bodyFont}
          />
        )}
      </PixelCamera>

      <ChapterStamp frame={frame} cues={CHAPTER_CUES} titleFont={titleFont} />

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
