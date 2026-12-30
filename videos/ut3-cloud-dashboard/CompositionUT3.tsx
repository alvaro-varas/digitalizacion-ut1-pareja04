import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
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
import { getSubtitle } from '../src/subtitles'
import { UNIT_TIMINGS } from '../src/timings'

const { fontFamily: bodyFont } = loadChakra('normal', { weights: ['600', '700'], subsets: ['latin'] })
const { fontFamily: titleFont } = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] })
const { fontFamily: monoFont } = loadMono('normal', { weights: ['700'], subsets: ['latin'] })

const T = UNIT_TIMINGS.UT3
const [, TURN_2] = T.turns

const HAT_POP_FRAME = 490
const BOARD_OPEN_FRAME = 514
const SCENE_VALIDATE_CHART_FRAME = 1010 // validarTrama + live dual-axis Chart.js preview
const SCENE_CLOUD_RLS_FRAME = 1448 // "Después envía cada registro por HTTPS..." + 08-flujo-telemetria-ut3.svg
const SCENE_COSTS_FRAME = 1822 // "Así pasamos de ~1500 EUR..." + 3-year CapEx/OpEx comparison
const OUTRO_FRAME = 2010 // "Pruébalo en el Monitor UT3."

const JORGITO_WAYPOINTS: Waypoint[] = [
  { frame: 0, x: 330, y: 518, size: 312 },
  { frame: 494, x: 330, y: 518, size: 312 },
  { frame: 526, x: 16, y: 620, size: 208 },
  { frame: 1995, x: 16, y: 620, size: 208 },
  { frame: 2028, x: 36, y: 616, size: 208 },
]

const PAQUITO_WAYPOINTS: Waypoint[] = [
  { frame: TURN_2.startFrame - 120, x: 1980, y: 478, size: 348, flipX: false },
  { frame: TURN_2.startFrame - 14, x: 1290, y: 478, size: 348, flipX: false },
  { frame: TURN_2.startFrame + 16, x: 1290, y: 478, size: 348 },
  { frame: 430, x: 1180, y: 486, size: 348 },
  { frame: 482, x: 1290, y: 478, size: 348 },
  { frame: 530, x: 1684, y: 540, size: 232 },
  { frame: 790, x: 1686, y: 588, size: 232 },
  { frame: 1010, x: 1684, y: 524, size: 232 },
  { frame: 1220, x: 1686, y: 580, size: 232 },
  { frame: 1448, x: 1684, y: 532, size: 232 },
  { frame: 1822, x: 1686, y: 580, size: 232 },
  { frame: 2010, x: 1676, y: 568, size: 232 },
]

const PAQUITO_POINTERS: PointerCue[] = [
  // Cellar: point to JSON packet flowing down the USB cable from micro:bit
  { startFrame: 340, endFrame: 472, x: 1380, y: 545, label: 'JSON por USB 115200', color: '#7cd0ff' },
  // Board 1: 4 layers (Mist -> Edge -> Fog -> Cloud)
  { startFrame: 655, endFrame: 734, x: 710, y: 390, label: 'Mist · Sensores', color: '#69b3d6' },
  { startFrame: 735, endFrame: 804, x: 870, y: 390, label: 'Edge · micro:bit v2', color: '#e8b948' },
  { startFrame: 805, endFrame: 914, x: 1045, y: 390, label: 'Fog · Web Serial', color: '#78c996' },
  { startFrame: 915, endFrame: 1004, x: 1220, y: 390, label: 'Cloud · Supabase UE', color: '#a48be0' },
  // Board 2: validarTrama() -> live Chart.js curve
  { startFrame: 1025, endFrame: 1185, x: 640, y: 340, label: 'validarTrama(obj)', color: '#78c996' },
  { startFrame: 1205, endFrame: 1440, x: 1280, y: 400, label: 'Chart.js · doble eje', color: '#e05a47' },
  // Board 3: 08-flujo-telemetria-ut3.svg + supabase.sql
  { startFrame: 1455, endFrame: 1544, x: 760, y: 340, label: 'USB → Dashboard web', color: '#69b3d6' },
  { startFrame: 1545, endFrame: 1689, x: 1060, y: 340, label: 'HTTPS POST + RLS', color: '#78c996' },
  { startFrame: 1690, endFrame: 1815, x: 1210, y: 340, label: 'PostgreSQL · eu-west-1', color: '#a48be0' },
  // Board 4: Costs comparison
  { startFrame: 1832, endFrame: 1905, x: 1280, y: 360, label: 'Servidor local ~1500 €', color: '#e05a47' },
  { startFrame: 1906, endFrame: 2002, x: 620, y: 360, label: 'Piloto Supabase 0 €', color: '#78c996' },
]

const DIAGRAM_LAYERS_STEPS: DiagramFocusStep[] = [
  { startFrame: 514, endFrame: 654, cx: 0.5, cy: 0.5, zoom: 1.0, label: '4 capas UT3', color: '#7a5a8c' },
  { startFrame: 655, endFrame: 734, cx: 0.14, cy: 0.54, zoom: 1.72, boxW: 0.23, boxH: 0.58, label: '1 · Mist', color: '#69b3d6' },
  { startFrame: 735, endFrame: 804, cx: 0.38, cy: 0.54, zoom: 1.72, boxW: 0.23, boxH: 0.58, label: '2 · Edge', color: '#e8b948' },
  { startFrame: 805, endFrame: 914, cx: 0.62, cy: 0.54, zoom: 1.72, boxW: 0.23, boxH: 0.58, label: '3 · Fog', color: '#78c996' },
  { startFrame: 915, endFrame: 1010, cx: 0.86, cy: 0.54, zoom: 1.72, boxW: 0.23, boxH: 0.58, label: '4 · Cloud', color: '#a48be0' },
]

const DIAGRAM_FLOW_STEPS: DiagramFocusStep[] = [
  { startFrame: 1448, endFrame: 1544, cx: 0.28, cy: 0.54, zoom: 1.56, boxW: 0.46, boxH: 0.62, label: '1 · Edge → Fog', color: '#69b3d6' },
  { startFrame: 1545, endFrame: 1689, cx: 0.63, cy: 0.54, zoom: 1.66, boxW: 0.28, boxH: 0.62, label: '2 · HTTPS + RLS', color: '#78c996' },
  { startFrame: 1690, endFrame: 1822, cx: 0.86, cy: 0.54, zoom: 1.68, boxW: 0.24, boxH: 0.62, label: '3 · PostgreSQL UE', color: '#a48be0' },
]

export function CompositionUT3() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const blinkOn = Math.floor(frame / 8) % 2 === 0

  const isBoardOpen = frame >= BOARD_OPEN_FRAME && frame < OUTRO_FRAME
  const isOutro = frame >= OUTRO_FRAME

  const doorOpen = interpolate(frame, [28, 95], [0, 0.58], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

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

  const packetProgress = (frame % 75) / 75
  const chartPointsCount = Math.max(
    4,
    Math.min(18, Math.floor((frame - SCENE_VALIDATE_CHART_FRAME) / 14) + 4),
  )

  const { speaker, text: subtitle } = getSubtitle('UT3', frame)
  const speakingTurn = T.turns.find((t) => frame >= t.startFrame && frame <= t.endFrame)
  const bgmVolume = speakingTurn ? 0.26 : 0.44

  let boardTitle = 'UT3 · ARQUITECTURA EN 4 CAPAS'
  let boardBadge = 'assets/diagrams/07-arquitectura-capas-ut3.svg'
  if (frame >= SCENE_COSTS_FRAME) {
    boardTitle = 'UT3 · COSTES (3 AÑOS) Y RGPD'
    boardBadge = 'ut3-cloud-dashboard/README.md'
  } else if (frame >= SCENE_CLOUD_RLS_FRAME) {
    boardTitle = 'UT3 · SUPABASE (eu-west-1) Y RLS'
    boardBadge = 'supabase.sql + 08-flujo-telemetria-ut3.svg'
  } else if (frame >= SCENE_VALIDATE_CHART_FRAME) {
    boardTitle = 'UT3 · validarTrama() + CHART.JS'
    boardBadge = 'ut3-cloud-dashboard/app.js'
  }

  const tempSeries = [10.4, 10.6, 10.9, 11.1, 11.3, 11.8, 12.4, 12.9, 12.6, 12.1, 11.7, 11.4, 11.2, 11.5, 11.9, 12.2, 11.8, 11.3]
  const luxSeries = [16, 18, 20, 19, 22, 48, 72, 68, 42, 24, 20, 18, 19, 21, 35, 56, 30, 19]

  const activeValidateLine =
    frame >= SCENE_VALIDATE_CHART_FRAME && frame < SCENE_CLOUD_RLS_FRAME
      ? Math.min(3, Math.floor((frame - SCENE_VALIDATE_CHART_FRAME) / 42))
      : -1
  const activeRlsLine =
    frame >= SCENE_CLOUD_RLS_FRAME && frame < SCENE_COSTS_FRAME
      ? Math.min(2, Math.floor((frame - SCENE_CLOUD_RLS_FRAME) / 115))
      : -1

  const lastIdx = chartPointsCount - 1
  const lastTemp = tempSeries[lastIdx]
  const lastX = 45 + lastIdx * 30
  const lastTempY = 280 - (lastTemp - 9.5) * 58
  const thresholdY = 280 - (12 - 9.5) * 58

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a120d', overflow: 'hidden' }}>
      <Audio src={staticFile(T.bgmFile)} volume={bgmVolume} />
      {T.turns.map((turn) => (
        <Sequence key={turn.file} from={turn.startFrame} durationInFrames={turn.durationFrames}>
          <Audio src={staticFile(`audio/${turn.file}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={HAT_POP_FRAME} durationInFrames={50}>
        <Audio src={staticFile('audio/sfx-hat-pop.wav')} volume={0.58} />
      </Sequence>
      {[BOARD_OPEN_FRAME + 14, SCENE_VALIDATE_CHART_FRAME + 10, SCENE_CLOUD_RLS_FRAME + 10, SCENE_COSTS_FRAME + 10].map((sf) => (
        <Sequence key={sf} from={sf} durationInFrames={34}>
          <Audio src={staticFile('audio/sfx-chalk.wav')} volume={0.34} />
        </Sequence>
      ))}

      <CellarBackdrop blinkOn={blinkOn} frame={frame} />

      {!isBoardOpen && !isOutro && (
        <>
          <CellarDoor openProgress={doorOpen} frame={frame} />
          <WallMicrobit2D
            left={1285}
            top={300}
            matrixMode="ok"
            blinkOn={blinkOn}
            usbPulse={blinkOn}
            cableLength={365}
            packetText='{"temp":11,"lux":20,"alert":0}'
            packetProgress={packetProgress}
          />
          <div
            style={{
              position: 'absolute',
              left: 48,
              top: 44,
              padding: '8px 18px',
              backgroundColor: 'rgba(33,22,18,0.9)',
              border: '4px solid #7a5a8c',
              fontFamily: titleFont,
              fontSize: 16,
              color: '#f2ead8',
            }}
          >
            UT3 · CLOUD & WEB
          </div>
          <div style={{ position: 'absolute', right: 54, top: 44, width: 520 }}>
            <ReadmeExcerptCard
              sourcePath="ut3-cloud-dashboard/README.md"
              heading="Del USB serie a la nube"
              fontFamily={bodyFont}
              monoFamily={monoFont}
              frame={frame}
              enterFrame={TURN_2.startFrame}
              activeLineIndex={frame >= 360 ? 1 : 0}
              lines={[
                { label: 'Antes', text: 'Tramas JSON sueltas sin gráficas ni histórico.' },
                { label: 'UT3', text: 'Web Serial + Chart.js + Supabase (eu-west-1).' },
              ]}
            />
          </div>
        </>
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
          {frame < SCENE_VALIDATE_CHART_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <DiagramCard
                file="07-arquitectura-capas-ut3.svg"
                caption="Capas reales UT3: Mist → Edge → Fog → Cloud"
                sourceLabel="07-arquitectura-capas-ut3.svg"
                height={440}
                frame={frame}
                enterFrame={BOARD_OPEN_FRAME}
                focusSteps={DIAGRAM_LAYERS_STEPS}
                viewportWidth={1330}
              />
              <ReadmeExcerptCard
                sourcePath="ut3-cloud-dashboard/README.md"
                heading="Entrada desde navegador (Fog)"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={BOARD_OPEN_FRAME + 10}
                activeLineIndex={frame >= 805 && frame < 915 ? 0 : -1}
                lines={[
                  { label: 'Web Serial', text: 'Chrome, Edge o Brave de escritorio a 115200 baudios (o Modo simulación).' },
                ]}
              />
            </div>
          )}

          {frame >= SCENE_VALIDATE_CHART_FRAME && frame < SCENE_CLOUD_RLS_FRAME && (
            <>
              <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <ReadmeExcerptCard
                  sourcePath="ut3-cloud-dashboard/app.js"
                  heading="validarTrama(obj)"
                  variant="code"
                  fontFamily={bodyFont}
                  monoFamily={monoFont}
                  frame={frame}
                  enterFrame={SCENE_VALIDATE_CHART_FRAME}
                  activeLineIndex={activeValidateLine}
                  lines={[
                    { text: 'temp:  number && Number.isFinite' },
                    { text: 'lux:   integer && 0 <= lux <= 255' },
                    { text: 'acc:   number && Number.isInteger' },
                    { text: 'alert: obj.alert === 0 || 1', accent: '#78c996' },
                  ]}
                />
                <ReadmeExcerptCard
                  sourcePath="ut3-cloud-dashboard/app.js"
                  heading="Filtros de seguridad"
                  fontFamily={bodyFont}
                  monoFamily={monoFont}
                  frame={frame}
                  enterFrame={SCENE_VALIDATE_CHART_FRAME + 10}
                  activeLineIndex={frame >= 1205 ? 1 : 0}
                  lines={[
                    { label: 'JSON roto', text: 'Se ignora y se registra aviso en el log.', accent: '#a83428' },
                    { label: 'Ventana', text: 'MAX_PUNTOS = 30 en Chart.js 4 local.' },
                  ]}
                />
              </div>

              <div
                style={{
                  flex: 1,
                  height: 470,
                  backgroundColor: '#fbf7ee',
                  border: '5px solid #3a2a1c',
                  borderRadius: 10,
                  padding: '16px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: bodyFont, fontWeight: 700, fontSize: 22, color: '#241a12' }}>
                    Chart.js 4 local · doble eje
                  </span>
                  <span style={{ fontFamily: monoFont, fontWeight: 700, fontSize: 16, color: '#497a5e' }}>
                    {chartPointsCount}/30 pts · {lastTemp.toFixed(1)} °C
                  </span>
                </div>
                <svg width="100%" height={330} viewBox="0 0 600 320" style={{ backgroundColor: '#fffdf7', border: '2px solid #d9cbb3' }}>
                  {[60, 120, 180, 240].map((gy) => (
                    <line key={gy} x1={40} y1={gy} x2={570} y2={gy} stroke="#ebe1cf" strokeWidth={2} />
                  ))}
                  {/* 12 °C threshold line */}
                  <line x1={40} y1={thresholdY} x2={570} y2={thresholdY} stroke="#b23a2e" strokeWidth={2.5} strokeDasharray="9 7" />
                  <text x={562} y={thresholdY - 6} textAnchor="end" fontFamily={monoFont} fontSize={13} fontWeight={700} fill="#b23a2e">
                    12 °C umbral
                  </text>
                  {/* Temperature polyline */}
                  <polyline
                    fill="none"
                    stroke="#d9534f"
                    strokeWidth={5}
                    points={tempSeries
                      .slice(0, chartPointsCount)
                      .map((v, i) => `${45 + i * 30},${280 - (v - 9.5) * 58}`)
                      .join(' ')}
                  />
                  {/* Light polyline */}
                  <polyline
                    fill="none"
                    stroke="#e59e30"
                    strokeWidth={4}
                    strokeDasharray="10 6"
                    points={luxSeries
                      .slice(0, chartPointsCount)
                      .map((v, i) => `${45 + i * 30},${280 - v * 2.6}`)
                      .join(' ')}
                  />
                  {/* Live pulsing point on newest sample */}
                  <circle
                    cx={lastX}
                    cy={lastTempY}
                    r={10 + Math.sin(frame * 0.35) * 3}
                    fill="rgba(217,83,79,0.22)"
                  />
                  <circle cx={lastX} cy={lastTempY} r={6} fill="#fffdf7" stroke="#d9534f" strokeWidth={3.5} />
                </svg>
                <div style={{ display: 'flex', gap: 24, fontFamily: bodyFont, fontWeight: 700, fontSize: 19 }}>
                  <span style={{ color: '#c43e3b' }}>● Temperatura (°C)</span>
                  <span style={{ color: '#c4831f' }}>┄ Luz (0-255)</span>
                </div>
              </div>
            </>
          )}

          {frame >= SCENE_CLOUD_RLS_FRAME && frame < SCENE_COSTS_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <DiagramCard
                file="08-flujo-telemetria-ut3.svg"
                caption="Flujo HTTPS hacia Supabase (eu-west-1, Irlanda)"
                sourceLabel="08-flujo-telemetria-ut3.svg"
                height={350}
                frame={frame}
                enterFrame={SCENE_CLOUD_RLS_FRAME}
                focusSteps={DIAGRAM_FLOW_STEPS}
                viewportWidth={1330}
              />
              <ReadmeExcerptCard
                sourcePath="ut3-cloud-dashboard/supabase.sql"
                heading="public.telemetria con RLS activo"
                variant="code"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={SCENE_CLOUD_RLS_FRAME + 8}
                activeLineIndex={activeRlsLine}
                lines={[
                  { text: 'POST {SUPABASE_URL}/rest/v1/telemetria' },
                  { text: 'alter table public.telemetria enable row level security;' },
                  { text: 'anon: INSERT y SELECT únicamente (sin UPDATE/DELETE)', accent: '#78c996' },
                ]}
              />
            </div>
          )}

          {frame >= SCENE_COSTS_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
                {[
                  {
                    isSupabase: true,
                    bg: '#253c2f',
                    border: '#78c996',
                    tag: 'BaaS: SUPABASE',
                    tagColor: '#9ee8ba',
                    val: '0 EUR (piloto)',
                    desc: 'CapEx 0 EUR · Plan gratis hasta 500 MB · Plan Pro ~900 EUR en 3 años.',
                    descColor: '#d8e8de',
                    active: frame >= 1906,
                    delay: 12,
                  },
                  {
                    isSupabase: false,
                    bg: '#3a2420',
                    border: '#e05a47',
                    tag: 'SERVIDOR LOCAL',
                    tagColor: '#ff9685',
                    val: '~1500 EUR+',
                    desc: 'CapEx 600-1000 EUR (equipo + SAI) + luz, copias y mantenimiento.',
                    descColor: '#ebd8d4',
                    active: frame >= 1832 && frame < 1906,
                    delay: 4,
                  },
                ].map((card) => {
                  const pop = spring({
                    frame: Math.max(0, frame - (SCENE_COSTS_FRAME + card.delay)),
                    fps,
                    config: { damping: 14, stiffness: 145, mass: 0.78 },
                  })
                  return (
                    <div
                      key={card.tag}
                      style={{
                        backgroundColor: card.bg,
                        border: `6px solid ${card.border}`,
                        borderRadius: 12,
                        padding: '26px 28px',
                        transform: `scale(${(pop * (card.active ? 1.03 : 0.98)).toFixed(4)})`,
                        boxShadow: card.active ? `0 0 26px ${card.border}55` : 'none',
                        opacity: pop,
                      }}
                    >
                      <div style={{ fontFamily: titleFont, fontSize: 18, color: card.tagColor }}>
                        {card.tag}
                      </div>
                      <div style={{ marginTop: 14, fontFamily: bodyFont, fontWeight: 700, fontSize: 52, color: '#fbf7ee' }}>
                        {card.val}
                      </div>
                      <div style={{ marginTop: 10, fontFamily: bodyFont, fontWeight: 600, fontSize: 24, color: card.descColor, lineHeight: 1.35 }}>
                        {card.desc}
                      </div>
                    </div>
                  )
                })}
              </div>
              <ReadmeExcerptCard
                sourcePath="ut3-cloud-dashboard/README.md"
                heading="RGPD y privacidad"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                frame={frame}
                enterFrame={SCENE_COSTS_FRAME + 16}
                activeLineIndex={frame >= 1945 ? 0 : -1}
                lines={[
                  { label: 'Región UE', text: 'eu-west-1 (Irlanda). Solo telemetría ambiental, sin datos personales.' },
                  { label: 'Secretos', text: 'config.js permanece excluido de Git.' },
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
            unitLabel="UT3 · CLOUD & DASHBOARD"
            unitTitle="Web Serial, Chart.js y Supabase en eu-west-1"
            urlText="alvaro-varas.github.io/digitalizacion-ut1-pareja04/#/docs/ut3-cloud-dashboard"
            extraNote="Pruébalo en vivo en la sección Monitor UT3 (/monitor)"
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
        isHappy={isOutro}
        titleFont={titleFont}
        bubble={
          !isBoardOpen && !isOutro
            ? {
                text: '?',
                color: '#7a5a8c',
                startFrame: 120,
                endFrame: 295,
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
