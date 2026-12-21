import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont as loadChakra } from '@remotion/google-fonts/ChakraPetch'
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono'
import { loadFont as loadPressStart } from '@remotion/google-fonts/PressStart2P'
import { ChisteraBoard } from '../src/components/ChisteraBoard'
import { DiagramCard, ReadmeExcerptCard } from '../src/components/RepoEvidence'
import {
  CellarBackdrop,
  DialogueBar,
  OutroCard,
  ShutterIntro,
} from '../src/components/StageChrome'
import { WallMicrobit2D } from '../src/components/WallMicrobit2D'
import { UNIT_TIMINGS } from '../src/timings'

const { fontFamily: bodyFont } = loadChakra('normal', { weights: ['600', '700'], subsets: ['latin'] })
const { fontFamily: titleFont } = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] })
const { fontFamily: monoFont } = loadMono('normal', { weights: ['700'], subsets: ['latin'] })

const T = UNIT_TIMINGS.UT3
const [, TURN_2] = T.turns

const HAT_POP_FRAME = 490
const BOARD_OPEN_FRAME = 514
const SCENE_VALIDATE_CHART_FRAME = 1010 // validarTrama + live dual-axis Chart.js preview
const SCENE_CLOUD_RLS_FRAME = 1390 // 08-flujo-telemetria-ut3.svg + supabase.sql RLS
const SCENE_COSTS_FRAME = 1750 // 3-year CapEx/OpEx comparison + RGPD eu-west-1
const OUTRO_FRAME = 1975

export function CompositionUT3() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const blinkOn = Math.floor(frame / 8) % 2 === 0

  const isBoardOpen = frame >= BOARD_OPEN_FRAME && frame < OUTRO_FRAME
  const isOutro = frame >= OUTRO_FRAME

  const jorgitoLeft = isBoardOpen || isOutro ? 16 : 330
  const jorgitoTop = isBoardOpen || isOutro ? 584 : 538
  const jorgitoSize = isBoardOpen || isOutro ? 244 : 292

  const paquitoEnter = Math.min(1, Math.max(0, (frame - (TURN_2.startFrame - 12)) / 24))
  const paquitoLeft = isBoardOpen || isOutro ? 1626 : Math.round(interpolate(paquitoEnter, [0, 1], [1980, 1290]))
  const paquitoTop = isBoardOpen || isOutro ? 546 : 494
  const paquitoSize = isBoardOpen || isOutro ? 274 : 332
  const showMagicHat = frame >= TURN_2.startFrame && frame < BOARD_OPEN_FRAME

  const packetProgress = (frame % 75) / 75
  const chartPointsCount = Math.max(
    4,
    Math.min(18, Math.floor((frame - SCENE_VALIDATE_CHART_FRAME) / 14) + 4),
  )

  let speaker: 'JORGITO' | 'PAQUITO' = 'JORGITO'
  let subtitle = 'La micro:bit manda líneas JSON por USB, pero ¿quién guarda todo si nadie mira la pantalla?'
  if (frame >= TURN_2.startFrame && frame < SCENE_VALIDATE_CHART_FRAME) {
    speaker = 'PAQUITO'
    subtitle = 'UT3 conecta 4 capas (Mist, Edge, Fog, Cloud) con Web Serial a 115200 baudios o simulación.'
  } else if (frame >= SCENE_VALIDATE_CHART_FRAME && frame < SCENE_CLOUD_RLS_FRAME) {
    speaker = 'PAQUITO'
    subtitle = 'validarTrama descarta líneas malformadas; Chart.js local grafica hasta 30 puntos en doble eje.'
  } else if (frame >= SCENE_CLOUD_RLS_FRAME && frame < SCENE_COSTS_FRAME) {
    speaker = 'PAQUITO'
    subtitle = 'Envía por HTTPS a public.telemetria en Supabase (eu-west-1) con RLS: anon solo INSERT/SELECT.'
  } else if (frame >= SCENE_COSTS_FRAME) {
    speaker = 'PAQUITO'
    subtitle = '0 EUR piloto gratis (500 MB) frente a ~1500 EUR+ on-premise. Pruébalo en Monitor UT3.'
  }

  const speaking = T.turns.some((t) => frame >= t.startFrame && frame <= t.endFrame)
  const bgmVolume = speaking ? 0.26 : 0.44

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

  // Deterministic preview series for animated dual-axis chart illustration
  const tempSeries = [10.4, 10.6, 10.9, 11.1, 11.3, 11.8, 12.4, 12.9, 12.6, 12.1, 11.7, 11.4, 11.2, 11.5, 11.9, 12.2, 11.8, 11.3]
  const luxSeries = [16, 18, 20, 19, 22, 48, 72, 68, 42, 24, 20, 18, 19, 21, 35, 56, 30, 19]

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

      <CellarBackdrop blinkOn={blinkOn} />

      {!isBoardOpen && !isOutro && (
        <>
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
              lines={[
                { label: 'Antes', text: 'Tramas JSON sueltas sin gráficas ni histórico.' },
                { label: 'UT3', text: 'Web Serial + Chart.js + Supabase (eu-west-1).' },
              ]}
            />
          </div>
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
          {frame < SCENE_VALIDATE_CHART_FRAME && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <DiagramCard
                file="07-arquitectura-capas-ut3.svg"
                caption="Capas reales UT3: Mist → Edge → Fog → Cloud"
                sourceLabel="07-arquitectura-capas-ut3.svg"
                height={420}
              />
              <ReadmeExcerptCard
                sourcePath="ut3-cloud-dashboard/README.md"
                heading="Entrada desde navegador (Fog)"
                fontFamily={bodyFont}
                monoFamily={monoFont}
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
                  lines={[
                    { label: 'JSON roto', text: 'Se ignora y se registra aviso en el log.', accent: '#a83428' },
                    { label: 'Ventana', text: 'MAX_PUNTOS = 30 en Chart.js 4 local.' },
                  ]}
                />
              </div>

              {/* Animated dual-axis Chart.js-style preview card */}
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
                    {chartPointsCount}/30 pts
                  </span>
                </div>
                <svg width="100%" height={330} viewBox="0 0 600 320" style={{ backgroundColor: '#fffdf7', border: '2px solid #d9cbb3' }}>
                  {[60, 120, 180, 240].map((gy) => (
                    <line key={gy} x1={40} y1={gy} x2={570} y2={gy} stroke="#ebe1cf" strokeWidth={2} />
                  ))}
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
                height={330}
              />
              <ReadmeExcerptCard
                sourcePath="ut3-cloud-dashboard/supabase.sql"
                heading="public.telemetria con RLS activo"
                variant="code"
                fontFamily={bodyFont}
                monoFamily={monoFont}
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
                <div
                  style={{
                    backgroundColor: '#253c2f',
                    border: '6px solid #78c996',
                    borderRadius: 12,
                    padding: '26px 28px',
                  }}
                >
                  <div style={{ fontFamily: titleFont, fontSize: 18, color: '#9ee8ba' }}>
                    BaaS: SUPABASE
                  </div>
                  <div style={{ marginTop: 14, fontFamily: bodyFont, fontWeight: 700, fontSize: 52, color: '#fbf7ee' }}>
                    0 EUR (piloto)
                  </div>
                  <div style={{ marginTop: 10, fontFamily: bodyFont, fontWeight: 600, fontSize: 24, color: '#d8e8de', lineHeight: 1.35 }}>
                    CapEx 0 EUR · Plan gratis hasta 500 MB · Plan Pro ~900 EUR en 3 años.
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: '#3a2420',
                    border: '6px solid #e05a47',
                    borderRadius: 12,
                    padding: '26px 28px',
                  }}
                >
                  <div style={{ fontFamily: titleFont, fontSize: 18, color: '#ff9685' }}>
                    SERVIDOR LOCAL
                  </div>
                  <div style={{ marginTop: 14, fontFamily: bodyFont, fontWeight: 700, fontSize: 52, color: '#fbf7ee' }}>
                    ~1500 EUR+
                  </div>
                  <div style={{ marginTop: 10, fontFamily: bodyFont, fontWeight: 600, fontSize: 24, color: '#ebd8d4', lineHeight: 1.35 }}>
                    CapEx 600-1000 EUR (equipo + SAI) + luz, copias y mantenimiento.
                  </div>
                </div>
              </div>
              <ReadmeExcerptCard
                sourcePath="ut3-cloud-dashboard/README.md"
                heading="RGPD y privacidad"
                fontFamily={bodyFont}
                monoFamily={monoFont}
                lines={[
                  { label: 'Región UE', text: 'eu-west-1 (Irlanda). Solo telemetría ambiental, sin datos personales.' },
                  { label: 'Secretos', text: 'config.js permanece excluido de Git.' },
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
            unitLabel="UT3 · CLOUD & DASHBOARD"
            unitTitle="Web Serial, Chart.js y Supabase en eu-west-1"
            urlText="alvaro-varas.github.io/digitalizacion-ut1-pareja04/#/docs/ut3-cloud-dashboard"
            extraNote="Pruébalo en vivo en la sección Monitor UT3 (/monitor)"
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
        }}
      />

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
