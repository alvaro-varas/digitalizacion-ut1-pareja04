import { Img, staticFile } from 'remotion'
import { CellarDoor } from './components/CellarDoor'
import {
  POSTER_GOLD,
  PosterCanvas,
  PosterFooter,
  PosterHeadline,
  PosterKicker,
  PosterPill,
  PosterStat,
} from './components/PosterKit'

/**
 * UT1 poster: the cellar door swings open on a cold-room inspection.
 * Jorgito checks the physical OT side while Paquito brings the IT data.
 */
export function PosterUT1() {
  return (
    <PosterCanvas
      side="right"
      tint="radial-gradient(circle at 14% 40%, rgba(120,180,228,0.26) 0%, rgba(120,180,228,0) 46%), radial-gradient(circle at 62% 26%, rgba(240,185,84,0.16) 0%, rgba(240,185,84,0) 40%)"
      backdrop={<CellarDoor openProgress={1} />}
    >
      {/* Jorgito inspecting the cold room */}
      <div
        style={{
          position: 'absolute',
          left: 552,
          top: 992,
          width: 420,
          height: 34,
          borderRadius: '50%',
          backgroundColor: 'rgba(9,6,4,0.55)',
        }}
      />
      <Img
        src={staticFile('sprites/cat-curious.png')}
        style={{
          position: 'absolute',
          left: 543,
          top: 594,
          width: 416,
          height: 416,
          imageRendering: 'pixelated',
          filter: 'drop-shadow(0 14px 0 rgba(9,6,4,0.45))',
        }}
      />

      {/* OT tag floating over the open doorway */}
      <div style={{ position: 'absolute', left: 366, top: 468, transform: 'rotate(-4deg)' }}>
        <PosterPill text="OT · Cámara física" color="#7cc6ef" />
      </div>

      {/* Paquito with the magic hat */}
      <div
        style={{
          position: 'absolute',
          left: 1432,
          top: 978,
          width: 340,
          height: 30,
          borderRadius: '50%',
          backgroundColor: 'rgba(9,6,4,0.55)',
        }}
      />
      <Img
        src={staticFile('sprites/mouse-hat-magic.png')}
        style={{
          position: 'absolute',
          left: 1371,
          top: 528,
          width: 464,
          height: 464,
          imageRendering: 'pixelated',
          filter: 'drop-shadow(0 14px 0 rgba(9,6,4,0.45))',
        }}
      />

      {/* Right text block */}
      <div
        style={{
          position: 'absolute',
          left: 1010,
          top: 64,
          width: 850,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <PosterKicker text="UT1 · Análisis IT / OT" color="#3e667a" />
        <PosterHeadline
          fontSize={116}
          lines={[{ text: '¿Qué vigila' }, { text: 'la cámara?', color: POSTER_GOLD }]}
        />
        <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
          <PosterStat label="TEMPERATURA" value="> 12 °C" note="Deterioro térmico" color="#e05a47" />
          <PosterStat label="LUZ" value="> 50" note="Puerta abierta" color="#e8b948" />
          <PosterStat label="EJE Z" value="±1500 mg" note="Golpes y sacudidas" color="#69b3d6" />
        </div>
      </div>

      <PosterFooter accent="#f0b954" />
    </PosterCanvas>
  )
}
