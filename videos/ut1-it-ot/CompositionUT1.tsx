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
import { UNIT_TIMINGS } from '../src/timings'

const { fontFamily: bodyFont } = loadChakra('normal', { weights: ['600', '700'], subsets: ['latin'] })
const { fontFamily: titleFont } = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] })
const { fontFamily: monoFont } = loadMono('normal', { weights: ['700'], subsets: ['latin'] })

const T = UNIT_TIMINGS.UT1
const [, TURN_2, TURN_3, TURN_4] = T.turns

const HAT_POP_FRAME = 510 // Paquito starts explaining OT vs IT -> pops blackboard out of chistera
const BOARD_OPEN_FRAME = 532
const SCENE_THRESHOLDS_FRAME = 930 // TURN_4 start: 3 thresholds table
const SCENE_EVOLUTION_FRAME = 1320 // Real evolution diagram UT1 -> UT2 -> UT3
const OUTRO_FRAME = 1525 // Clean outro card with GitHub Pages URL

export function CompositionUT1() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const blinkOn = Math.floor(frame / 8) % 2 === 0

  const isBoardOpen = frame >= BOARD_OPEN_FRAME && frame < OUTRO_FRAME
  const isOutro = frame >= OUTRO_FRAME
  const doorOpen =
    frame < 120
      ? 0
      : frame < 230
        ? interpolate(frame, [120, 190], [0, 0.72], { extrapolateRight: 'clamp' })
        : 0.72
  const isTempAlert = frame >= 300 && frame < BOARD_OPEN_FRAME
  const tempVal = frame < 220 ? '11,5 °C' : frame < 300 ? '12,0 °C' : '12,8 °C'

  // Jorgito walks gently toward the door, then steps aside when blackboard opens
  const jorgitoWalk = Math.min(1, Math.max(0, (frame - 8) / 50))
  const jorgitoLeft = isBoardOpen || isOutro ? 18 : Math.round(180 + jorgitoWalk * 165)
  const jorgitoTop = isBoardOpen || isOutro ? 584 : 538 + (frame >= 8 && frame < 58 && Math.floor(frame / 6) % 2 === 0 ? -4 : 0)
  const jorgitoSize = isBoardOpen || isOutro ? 244 : 292

  // Paquito enters cleanly from the right when Turn 2 starts
  const paquitoEnter = Math.min(1, Math.max(0, (frame - (TURN_2.startFrame - 12)) / 26))
  const paquitoLeft = isBoardOpen || isOutro ? 1626 : Math.round(interpolate(paquitoEnter, [0, 1], [1980, 1290]))
  const paquitoTop = isBoardOpen || isOutro ? 546 : 494
  const paquitoSize = isBoardOpen || isOutro ? 274 : 332
  const showMagicHat = frame >= TURN_2.startFrame && frame < BOARD_OPEN_FRAME

  // Dynamic concise subtitle matching exact spoken segments
  let speaker: 'JORGITO' | 'PAQUITO' = 'JORGITO'
  let subtitle = 'Oye Paquito, si todo huele tan bien, ¿qué problema hay con revisar la cámara a ojo?'
  if (frame >= TURN_2.startFrame && frame < 500) {
    speaker = 'PAQUITO'
    subtitle = 'La supervisión manual dificulta detectar rápido condiciones desfavorables y arriesga lotes enteros.'
  } else if (frame >= 500 && frame < TURN_3.startFrame) {
    speaker = 'PAQUITO'
    subtitle = 'En la UT1 separamos el entorno OT (cámara física) y el entorno IT (datos y visualización).'
  } else if (frame >= TURN_3.startFrame && frame < TURN_4.startFrame) {
    speaker = 'JORGITO'
    subtitle = '¿Y qué números vigilamos ahí dentro?'
  } else if (frame >= TURN_4.startFrame && frame < SCENE_EVOLUTION_FRAME) {
    speaker = 'PAQUITO'
    subtitle = 'Tres umbrales iniciales: Temp > 12 °C, Luz > 50 y aceleración Z de ±1500 mg.'
  } else if (frame >= SCENE_EVOLUTION_FRAME) {
    speaker = 'PAQUITO'
    subtitle = 'Así protegemos cada lote artesanal. Mira el análisis IT/OT en la web, apartado UT1.'
  }

  const speaking = T.turns.some((t) => frame >= t.startFrame && frame <= t.endFrame)
  const bgmVolume = speaking ? 0.27 : 0.44

  let boardTitle = 'UT1 · ANÁLISIS IT / OT'
  let boardBadge = 'assets/diagrams/03-arquitectura-it-ot.svg'
  if (frame >= SCENE_EVOLUTION_FRAME) {
    boardTitle = 'UT1 → UT2 → UT3 · EVOLUCIÓN'
    boardBadge = 'assets/diagrams/01-evolucion-proyecto.svg'
  } else if (frame >= SCENE_THRESHOLDS_FRAME) {
    boardTitle = 'UT1 · UMBRALES INICIALES'
    boardBadge = 'ut1-it-ot/README.md'
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a120d', overflow: 'hidden' }}>
      <Audio src={staticFile(T.bgmFile)} volume={bgmVolume} />
      {T.turns.map((turn) => (
        <Sequence key={turn.file} from={turn.startFrame} durationInFrames={turn.durationFrames}>
          <Audio src={staticFile(`audio/${turn.file}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={300} durationInFrames={36}>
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

      <CellarBackdrop blinkOn={blinkOn} redWash={isTempAlert && !isBoardOpen && !isOutro} />

      {/* Physically hinged cold-room door opening over cellar doorway */}
      {!isBoardOpen && !isOutro && <CellarDoor openProgress={doorOpen} />}

      {/* Detailed 2D pixel-art wall-mounted micro:bit v2 */}
      {!isBoardOpen && !isOutro && (
        <WallMicrobit2D
          left={1285}
          top={300}
          matrixMode={isTempAlert ? 'no' : 'ok'}
          blinkOn={blinkOn}
          p0Active={isTempAlert}
          cableLength={365}
        />
      )}

      {/* Top-left context pill & top-right temp HUD during cellar scenes */}
      {!isBoardOpen && !isOutro && (
        <>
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
            />
          ) : (
            <div style={{ position: 'absolute', right: 54, top: 44, width: 520 }}>
              <ReadmeExcerptCard
                sourcePath="ut1-it-ot/README.md"
                heading="ANTES: supervisión manual"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                lines={[
                  { label: 'Empresa', text: 'Quesería Artesanal Montes de Zamora S.L.' },
                  { label: 'Riesgo', text: 'Dificulta detectar a tiempo calor, luz o golpes.', accent: '#a83428' },
                ]}
              />
            </div>
          )}
        </>
      )}

      {/* Magic top hat -> slate blackboard carrying real repo diagrams and README tables */}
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
          {frame < SCENE_THRESHOLDS_FRAME && (
            <DiagramCard
              file="03-arquitectura-it-ot.svg"
              caption="Arquitectura IT/OT real del proyecto"
              sourceLabel="03-arquitectura-it-ot.svg"
              height={500}
            />
          )}

          {frame >= SCENE_THRESHOLDS_FRAME && frame < SCENE_EVOLUTION_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <ReadmeExcerptCard
                sourcePath="ut1-it-ot/README.md"
                heading="Umbrales iniciales acordados para la cámara OT"
                fontFamily={bodyFont}
                monoFamily={monoFont}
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
                ].map((kpi) => (
                  <div
                    key={kpi.title}
                    style={{
                      backgroundColor: 'rgba(0,0,0,0.28)',
                      border: `5px solid ${kpi.color}`,
                      borderRadius: 10,
                      padding: '22px 18px',
                      textAlign: 'center',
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
                ))}
              </div>
            </div>
          )}

          {frame >= SCENE_EVOLUTION_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <DiagramCard
                file="01-evolucion-proyecto.svg"
                caption="Hoja de ruta verificada: de UT1 a UT3"
                sourceLabel="01-evolucion-proyecto.svg"
                height={390}
              />
              <ReadmeExcerptCard
                sourcePath="README.md"
                heading="Por qué importa empezar por IT/OT"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                lines={[
                  { text: 'Define qué variables vigilar en la cámara antes de programar micro:bit (UT2) y nube (UT3).' },
                ]}
              />
            </div>
          )}
        </ChisteraBoard>
      )}

      {/* Clean outro card */}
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
          />
        </>
      )}

      {/* Jorgito (cat) */}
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
        }}
      />

      {/* Paquito (professor mouse) */}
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
