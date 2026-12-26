import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont as loadChakra } from '@remotion/google-fonts/ChakraPetch'
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono'
import { loadFont as loadPressStart } from '@remotion/google-fonts/PressStart2P'
import { CellarDoor } from '../src/components/CellarDoor'
import { ChisteraBoard } from '../src/components/ChisteraBoard'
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
  samplePointer,
  sampleWaypoints,
  type PointerCue,
  type Waypoint,
} from '../src/components/StageMotion'
import { WallMicrobit2D } from '../src/components/WallMicrobit2D'
import { getSubtitle } from '../src/subtitles'
import { UNIT_TIMINGS } from '../src/timings'

const { fontFamily: bodyFont } = loadChakra('normal', { weights: ['600', '700'], subsets: ['latin'] })
const { fontFamily: titleFont } = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] })
const { fontFamily: monoFont } = loadMono('normal', { weights: ['700'], subsets: ['latin'] })

const T = UNIT_TIMINGS.UT1
const [, TURN_2] = T.turns

const DOOR_OPEN_START = 595 // "Por eso en la UT1 analizamos el entorno OT, la cámara física"
const DOOR_OPEN_END = 665
const HAT_POP_FRAME = 696 // Paquito pasa a "y el entorno IT, que recibe y muestra los datos"
const BOARD_OPEN_FRAME = 718
const TEMP_ALERT_FRAME = 410 // "condiciones desfavorables" -> 12,8 °C
const SCENE_THRESHOLDS_FRAME = T.turns[3].startFrame - 2 // TURN_4: tres umbrales
const SCENE_EVOLUTION_FRAME = T.turns[3].startFrame + 434 // "Así protegemos cada lote artesanal"
const OUTRO_FRAME = 1525

const JORGITO_WAYPOINTS: Waypoint[] = [
  { frame: 0, x: 180, y: 518, size: 312 },
  { frame: 62, x: 345, y: 518, size: 312 },
  { frame: 702, x: 345, y: 518, size: 312 },
  { frame: 734, x: 12, y: 624, size: 204 },
  { frame: 1510, x: 12, y: 624, size: 204 },
  { frame: 1542, x: 36, y: 616, size: 214 },
]

const PAQUITO_WAYPOINTS: Waypoint[] = [
  { frame: TURN_2.startFrame - 14, x: 1980, y: 478, size: 348 },
  { frame: TURN_2.startFrame + 16, x: 1290, y: 478, size: 348 },
  { frame: 440, x: 1230, y: 486, size: 348 },
  { frame: 595, x: 1030, y: 492, size: 348 },
  { frame: 690, x: 1290, y: 478, size: 348 },
  { frame: 734, x: 1692, y: 548, size: 216 },
  { frame: 920, x: 1696, y: 596, size: 216 },
  { frame: 1150, x: 1688, y: 536, size: 216 },
  { frame: 1370, x: 1696, y: 590, size: 216 },
  { frame: 1525, x: 1684, y: 576, size: 220 },
]

const PAQUITO_POINTERS: PointerCue[] = [
  // Cellar: point to wall micro:bit / thermal condition, then to the opening cold-room door (OT)
  { startFrame: 418, endFrame: 575, x: 1380, y: 372, label: 'Sensor OT · 12,8 °C', color: '#e05a47' },
  { startFrame: 602, endFrame: 678, x: 210, y: 570, label: 'Entorno OT · Cámara', color: '#69b3d6' },
  // Board 1 (03-arquitectura-it-ot.svg): OT side -> micro:bit -> IT side
  { startFrame: 765, endFrame: 842, x: 805, y: 465, label: 'Entorno OT · Cámara física', color: '#69b3d6' },
  { startFrame: 843, endFrame: 925, x: 1125, y: 455, label: 'Entorno IT · Datos', color: '#e8b948' },
  // Board 2 (3 KPI thresholds)
  { startFrame: 950, endFrame: 1085, x: 510, y: 575, label: 'Temperatura > 12 °C', color: '#e05a47' },
  { startFrame: 1086, endFrame: 1215, x: 960, y: 575, label: 'Luz > 50', color: '#e8b948' },
  { startFrame: 1216, endFrame: 1360, x: 1410, y: 575, label: 'Aceleración Z ±1500 mg', color: '#69b3d6' },
  // Board 3 (01-evolucion-proyecto.svg)
  { startFrame: 1378, endFrame: 1445, x: 770, y: 380, label: 'UT1 · Base IT/OT', color: '#e8b948' },
  { startFrame: 1446, endFrame: 1520, x: 1165, y: 380, label: 'UT2 → UT3 · Evolución', color: '#78c996' },
]

const DIAGRAM_IT_OT_STEPS: DiagramFocusStep[] = [
  { startFrame: 718, endFrame: 764, cx: 0.5, cy: 0.5, zoom: 1.0, label: 'Vista general IT / OT', color: '#3e667a' },
  { startFrame: 765, endFrame: 842, cx: 0.25, cy: 0.56, zoom: 1.56, boxW: 0.36, boxH: 0.56, label: '1 · Entorno OT (cámara)', color: '#69b3d6' },
  { startFrame: 843, endFrame: 930, cx: 0.72, cy: 0.54, zoom: 1.56, boxW: 0.44, boxH: 0.56, label: '2 · micro:bit → Entorno IT', color: '#e8b948' },
]

const DIAGRAM_EVO_STEPS: DiagramFocusStep[] = [
  { startFrame: 1364, endFrame: 1445, cx: 0.24, cy: 0.58, zoom: 1.48, boxW: 0.32, boxH: 0.48, label: 'UT1 · Análisis', color: '#e8b948' },
  { startFrame: 1446, endFrame: 1492, cx: 0.72, cy: 0.58, zoom: 1.45, boxW: 0.46, boxH: 0.48, label: 'UT2 y UT3 · Evolución', color: '#78c996' },
  { startFrame: 1493, endFrame: 1525, cx: 0.5, cy: 0.52, zoom: 1.0, label: 'Hoja de ruta completa', color: '#3e667a' },
]

export function CompositionUT1() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const blinkOn = Math.floor(frame / 8) % 2 === 0

  const isBoardOpen = frame >= BOARD_OPEN_FRAME && frame < OUTRO_FRAME
  const isOutro = frame >= OUTRO_FRAME
  const doorOpen = interpolate(frame, [DOOR_OPEN_START, DOOR_OPEN_END], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const cellarFade = interpolate(frame, [BOARD_OPEN_FRAME, BOARD_OPEN_FRAME + 16], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const showCellarUi = !isOutro && frame < BOARD_OPEN_FRAME + 16
  const isTempAlert = frame >= TEMP_ALERT_FRAME && frame < BOARD_OPEN_FRAME
  const tempVal = frame < 220 ? '11,5 °C' : frame < TEMP_ALERT_FRAME ? '12,0 °C' : '12,8 °C'
  const tempRatio = frame < 220 ? 0.46 : frame < TEMP_ALERT_FRAME ? 0.68 : 0.94

  const jorgito = sampleWaypoints(frame, JORGITO_WAYPOINTS)
  const paquito = sampleWaypoints(frame, PAQUITO_WAYPOINTS)
  const pointer = samplePointer(frame, PAQUITO_POINTERS)
  const showMagicHat = frame >= HAT_POP_FRAME - 38 && frame < BOARD_OPEN_FRAME

  const { speaker, text: subtitle } = getSubtitle('UT1', frame)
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
    frame >= 950 && frame < 1086 ? 0 : frame >= 1086 && frame < 1216 ? 1 : frame >= 1216 && frame < 1364 ? 2 : -1

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a120d', overflow: 'hidden' }}>
      <Audio src={staticFile(T.bgmFile)} volume={bgmVolume} />
      {T.turns.map((turn) => (
        <Sequence key={turn.file} from={turn.startFrame} durationInFrames={turn.durationFrames}>
          <Audio src={staticFile(`audio/${turn.file}.wav`)} volume={1} />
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

      <CellarBackdrop
        blinkOn={blinkOn}
        redWash={isTempAlert && !isBoardOpen && !isOutro}
        frame={frame}
      />

      {showCellarUi && (
        <div style={{ position: 'absolute', inset: 0, opacity: cellarFade, pointerEvents: 'none' }}>
          <CellarDoor openProgress={doorOpen} frame={frame} />

          <WallMicrobit2D
            left={1285}
            top={300}
            matrixMode={isTempAlert ? 'no' : 'ok'}
            blinkOn={blinkOn}
            p0Active={isTempAlert}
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
            UT1 · IT / OT
          </div>

          {frame < TURN_2.startFrame ? (
            <TempHudBadge
              tempLabel={tempVal}
              isAlert={isTempAlert}
              blinkOn={blinkOn}
              titleFont={titleFont}
              bodyFont={bodyFont}
              frame={frame}
              tempRatio={tempRatio}
            />
          ) : (
            <div style={{ position: 'absolute', right: 54, top: 44, width: 520 }}>
              <ReadmeExcerptCard
                sourcePath="ut1-it-ot/README.md"
                heading="ANTES: supervisión manual"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={TURN_2.startFrame}
                activeLineIndex={frame >= TEMP_ALERT_FRAME ? 1 : 0}
                lines={[
                  { label: 'Empresa', text: 'Quesería Artesanal Montes de Zamora S.L.' },
                  { label: 'Riesgo', text: 'Dificulta detectar a tiempo calor, luz o golpes.', accent: '#a83428' },
                ]}
              />
            </div>
          )}
        </div>
      )}

      {!isOutro && (
        <ChisteraBoard
          frame={frame}
          fps={fps}
          hatPopFrame={HAT_POP_FRAME}
          boardOpenFrame={BOARD_OPEN_FRAME}
          hatOriginX={paquito.x + 88}
          hatOriginY={paquito.y + 168}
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
                  const pop = spring({
                    frame: Math.max(0, frame - (SCENE_THRESHOLDS_FRAME + 6 + idx * 7)),
                    fps,
                    config: { damping: 14, stiffness: 150, mass: 0.75 },
                  })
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
        </ChisteraBoard>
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
        </>
      )}

      <JorgitoActor
        frame={frame}
        fps={fps}
        x={jorgito.x}
        y={jorgito.y}
        size={jorgito.size}
        isWalking={jorgito.isWalking}
        isSpeaking={speakingTurn?.speaker === 'JORGITO'}
        titleFont={titleFont}
        bubble={
          !isBoardOpen && !isOutro
            ? {
                text: '?',
                color: '#3e667a',
                startFrame: 48,
                endFrame: 240,
              }
            : null
        }
      />

      {frame >= TURN_2.startFrame - 14 && (
        <PaquitoActor
          frame={frame}
          x={paquito.x}
          y={paquito.y}
          size={paquito.size}
          isWalking={paquito.isWalking}
          isSpeaking={speakingTurn?.speaker === 'PAQUITO'}
          hasMagicHat={showMagicHat}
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
