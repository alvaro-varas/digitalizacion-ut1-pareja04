import { Img, staticFile } from 'remotion'
import { CellarDoor } from './components/CellarDoor'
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

/**
 * UT2 poster: the pushed blue door and the micro:bit going red with an X.
 */
export function PosterUT2() {
  return (
    <PosterCanvas
      side="left"
      tint="radial-gradient(circle at 76% 44%, rgba(224,74,54,0.34) 0%, rgba(224,74,54,0) 50%), radial-gradient(circle at 22% 78%, rgba(120,170,220,0.16) 0%, rgba(120,170,220,0) 46%)"
      backdrop={<CellarDoor openProgress={0.88} />}
    >
      {/* Red alert halo behind the wall-mounted micro:bit */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 110,
          width: 900,
          height: 900,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,96,72,0.4) 0%, rgba(255,96,72,0.14) 43%, rgba(255,96,72,0) 70%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(190,40,26,0.1)',
        }}
      />

      {/* Giant wall micro:bit showing the red X (exact x7 integer scale) */}
      <WallMicrobit2D
        left={1136}
        top={304}
        scale={7}
        matrixMode="no"
        blinkOn
        p0Active
        usbPulse
        cableLength={350}
      />

      {/* Floating alert HUD */}
      <div
        style={{
          position: 'absolute',
          left: 1470,
          top: 70,
          width: 386,
          padding: '12px 18px 16px',
          transform: 'rotate(2deg)',
          backgroundColor: '#f2ead8',
          border: '8px solid #b23a2e',
          boxShadow: '0 10px 0 #1a120d',
        }}
      >
        <div
          style={{
            backgroundColor: '#b23a2e',
            color: '#fbf7ee',
            fontFamily: posterTitleFont,
            fontSize: 15,
            lineHeight: 1.2,
            textAlign: 'center',
            padding: '8px 10px',
            letterSpacing: 1,
          }}
        >
          ALERTA &gt; 12 °C
        </div>
        <div
          style={{
            marginTop: 10,
            textAlign: 'center',
            fontFamily: posterBodyFont,
            fontWeight: 700,
            fontSize: 58,
            lineHeight: 1,
            color: '#b23a2e',
          }}
        >
          13,2 °C
        </div>
      </div>

      {/* Jorgito startled by the alarm */}
      <div
        style={{
          position: 'absolute',
          left: 588,
          top: 984,
          width: 350,
          height: 30,
          borderRadius: '50%',
          backgroundColor: 'rgba(9,6,4,0.55)',
        }}
      />
      <Img
        src={staticFile('sprites/cat-curious.png')}
        style={{
          position: 'absolute',
          left: 554,
          top: 596,
          width: 416,
          height: 416,
          imageRendering: 'pixelated',
          transform: 'rotate(-5deg)',
          transformOrigin: 'center bottom',
          filter: 'drop-shadow(0 14px 0 rgba(9,6,4,0.45))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 790,
          top: 424,
          width: 132,
          height: 132,
          transform: 'rotate(-9deg)',
          backgroundColor: '#e05a47',
          border: '8px solid #1a120d',
          boxShadow: '0 10px 0 rgba(9,6,4,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: posterTitleFont,
          fontSize: 82,
          lineHeight: 1,
          color: '#fbf7ee',
        }}
      >
        !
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
        <PosterKicker text="UT2 · BBC micro:bit v2" color="#355c46" />
        <PosterHeadline
          fontSize={118}
          lines={[{ text: 'Alerta en' }, { text: '2 segundos', color: '#ff6a4d' }]}
        />
        <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
          <PosterPill text="> 12 °C" color="#e05a47" />
          <PosterPill text="Luz > 50" color="#e8b948" />
          <PosterPill text="±1500 mg" color="#69b3d6" />
        </div>
      </div>

      {/* JSON line leaving the board */}
      <div
        style={{
          position: 'absolute',
          left: 1490,
          top: 904,
          transform: 'rotate(-2deg)',
          padding: '12px 18px',
          backgroundColor: '#1d2f3c',
          border: '5px solid #7cd0ff',
          boxShadow: '0 8px 0 #1a120d',
          fontFamily: posterMonoFont,
          fontWeight: 700,
          fontSize: 24,
          color: '#b8e8ff',
          whiteSpace: 'nowrap',
        }}
      >
        {'{"temp":13.2,"alert":1}'}
      </div>

      <PosterFooter accent="#ff6a4d" />
    </PosterCanvas>
  )
}
