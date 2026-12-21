import { useMemo } from 'react'
import { ThreeCanvas } from '@remotion/three'
import * as THREE from 'three'

export type MatrixMode = 'ok' | 'ghost' | 'tortoise' | 'sad' | 'no'

export interface Microbit3DProps {
  width: number
  height: number
  scaleFactor?: number
  rotationY: number
  rotationX: number
  matrixMode: MatrixMode
  blinkOn: boolean
  p0Active: boolean
  usbPulse: boolean
}

const MATRIX_PATTERNS: Record<MatrixMode, readonly string[]> = {
  ok: ['00000', '01010', '00000', '10001', '01110'],
  ghost: ['01110', '10101', '11111', '11111', '10101'],
  tortoise: ['00000', '01110', '11111', '01010', '00000'],
  sad: ['00000', '01010', '00000', '01110', '10001'],
  no: ['10001', '01010', '00100', '01010', '10001'],
}

function makeToonGradient(): THREE.DataTexture {
  const colors = new Uint8Array([
    95, 95, 95, 255,
    185, 185, 185, 255,
    255, 255, 255, 255,
  ])
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.needsUpdate = true
  return tex
}

function makeRoundedBoardGeometry(w: number, h: number, r: number, depth: number): THREE.ExtrudeGeometry {
  const x = -w / 2
  const y = -h / 2
  const shape = new THREE.Shape()
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.quadraticCurveTo(x + w, y, x + w, y + r)
  shape.lineTo(x + w, y + h - r)
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  shape.lineTo(x + r, y + h)
  shape.quadraticCurveTo(x, y + h, x, y + h - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  })
  geo.center()
  return geo
}

function makeTriangleGeometry(
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
): THREE.ShapeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(p1[0], p1[1])
  shape.lineTo(p2[0], p2[1])
  shape.lineTo(p3[0], p3[1])
  shape.closePath()
  return new THREE.ShapeGeometry(shape)
}

function MicrobitMesh({
  rotationY,
  rotationX,
  matrixMode,
  blinkOn,
  p0Active,
  usbPulse,
}: Omit<Microbit3DProps, 'width' | 'height' | 'scaleFactor'>) {
  const assets = useMemo(() => {
    const gradient = makeToonGradient()
    const pcbGeo = makeRoundedBoardGeometry(5.0, 4.0, 0.36, 0.16)
    const triRed = makeTriangleGeometry([-2.3, 1.8], [-1.35, 1.8], [-2.3, 0.9])
    const triYellow = makeTriangleGeometry([-1.25, 1.8], [-0.65, 1.8], [-1.25, 1.2])
    const triGreen = makeTriangleGeometry([-2.3, 0.78], [-1.7, 0.78], [-2.3, 0.18])
    const triBlue = makeTriangleGeometry([2.3, 1.8], [1.4, 1.8], [2.3, 0.95])
    return { gradient, pcbGeo, triRed, triYellow, triGreen, triBlue }
  }, [])

  const pattern = MATRIX_PATTERNS[matrixMode]
  const isOk = matrixMode === 'ok'
  const ringXs = [-1.82, -0.92, 0.0, 0.92, 1.82]
  const toothXs: number[] = []
  for (let i = -2.2; i <= 2.2; i += 0.22) {
    if (ringXs.every((rx) => Math.abs(rx - i) > 0.34)) toothXs.push(Number(i.toFixed(2)))
  }

  return (
    <group rotation={[rotationX, rotationY, 0]}>
      {/* Main rounded PCB */}
      <mesh geometry={assets.pcbGeo}>
        <meshToonMaterial color="#272d38" gradientMap={assets.gradient} />
      </mesh>
      {/* Crisp bevel rim around PCB so dark board pops cleanly against chalkboard */}
      <mesh geometry={assets.pcbGeo} scale={[1.018, 1.022, 0.85]}>
        <meshBasicMaterial color="#4e596e" side={THREE.BackSide} />
      </mesh>

      {/* --- FRONT FACE (+Z) --- */}
      {/* Decorative silkscreen corner triangles */}
      <mesh geometry={assets.triRed} position={[0, 0, 0.125]}>
        <meshBasicMaterial color="#e04f3d" />
      </mesh>
      <mesh geometry={assets.triYellow} position={[0, 0, 0.125]}>
        <meshBasicMaterial color="#f0c14b" />
      </mesh>
      <mesh geometry={assets.triGreen} position={[0, 0, 0.125]}>
        <meshBasicMaterial color="#4da36d" />
      </mesh>
      <mesh geometry={assets.triBlue} position={[0, 0, 0.125]}>
        <meshBasicMaterial color="#4893c7" />
      </mesh>

      {/* Gold capacitive touch logo */}
      <mesh position={[0, 1.24, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.18, 0.56, 2, 8]} />
        <meshToonMaterial color="#e3b946" gradientMap={assets.gradient} />
      </mesh>
      <mesh position={[0, 1.24, 0.33]}>
        <boxGeometry args={[0.52, 0.11, 0.04]} />
        <meshBasicMaterial color="#181a20" />
      </mesh>

      {/* v2 Microphone pinhole & glowing indicator */}
      <mesh position={[1.05, 1.24, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.05, 10]} />
        <meshToonMaterial color="#7b8494" gradientMap={assets.gradient} />
      </mesh>
      <mesh position={[1.34, 1.24, 0.15]}>
        <boxGeometry args={[0.14, 0.12, 0.05]} />
        <meshBasicMaterial color={matrixMode === 'ok' ? '#6be09a' : '#ff6b57'} />
      </mesh>

      {/* Tactile Button A (left) */}
      <group position={[-1.62, 0.05, 0.14]}>
        <mesh>
          <boxGeometry args={[0.74, 0.74, 0.1]} />
          <meshToonMaterial color="#aeb6c2" gradientMap={assets.gradient} />
        </mesh>
        <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.16, 12]} />
          <meshToonMaterial color="#2a2d36" gradientMap={assets.gradient} />
        </mesh>
      </group>

      {/* Tactile Button B (right) */}
      <group position={[1.62, 0.05, 0.14]}>
        <mesh>
          <boxGeometry args={[0.74, 0.74, 0.1]} />
          <meshToonMaterial color="#aeb6c2" gradientMap={assets.gradient} />
        </mesh>
        <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.16, 12]} />
          <meshToonMaterial color="#2a2d36" gradientMap={assets.gradient} />
        </mesh>
      </group>

      {/* Central recessed 5x5 LED matrix backing */}
      <mesh position={[0, 0.05, 0.125]}>
        <boxGeometry args={[2.02, 1.98, 0.05]} />
        <meshBasicMaterial color="#121014" />
      </mesh>
      {pattern.map((row, r) =>
        row.split('').map((cell, c) => {
          const active = cell === '1'
          const lx = -0.72 + c * 0.36
          const ly = 0.77 - r * 0.36
          const color = !active
            ? '#2b1d1f'
            : isOk
              ? '#78e89e'
              : blinkOn || matrixMode !== 'no'
                ? '#ff5b47'
                : '#8f2521'
          return (
            <mesh key={`${r}-${c}`} position={[lx, ly, active ? 0.18 : 0.15]}>
              <boxGeometry args={[0.24, 0.24, active ? 0.08 : 0.04]} />
              <meshBasicMaterial color={color} />
            </mesh>
          )
        }),
      )}

      {/* Gold edge connector narrow teeth (front & back protruding past bevel) */}
      {toothXs.map((tx) => (
        <mesh key={tx} position={[tx, -1.66, 0]}>
          <boxGeometry args={[0.13, 0.68, 0.30]} />
          <meshToonMaterial color="#e0b53e" gradientMap={assets.gradient} />
        </mesh>
      ))}

      {/* 5 Gold Ring Pads: 0 (P0), 1, 2, 3V, GND (clearly visible past ±0.12 PCB faces) */}
      {ringXs.map((rx, idx) => {
        const isP0 = idx === 0 && p0Active
        return (
          <group key={rx} position={[rx, -1.62, 0]}>
            <mesh scale={[1, 1, 1.8]}>
              <torusGeometry args={[0.24, 0.1, 8, 16]} />
              <meshToonMaterial
                color={isP0 ? (blinkOn ? '#ff644f' : '#cc3328') : '#e5bd4b'}
                gradientMap={assets.gradient}
              />
            </mesh>
            <mesh position={[0, 0, 0.155]}>
              <ringGeometry args={[0.15, 0.33, 18]} />
              <meshBasicMaterial color={isP0 ? (blinkOn ? '#ffb099' : '#ff5a47') : '#f7dc7e'} />
            </mesh>
            <mesh position={[0, 0, -0.155]} rotation={[0, Math.PI, 0]}>
              <ringGeometry args={[0.15, 0.33, 18]} />
              <meshBasicMaterial color={isP0 ? (blinkOn ? '#ffb099' : '#ff5a47') : '#e0b53e'} />
            </mesh>
            {/* Dark drilled hole center visible on both sides */}
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.145, 0.145, 0.33, 12]} />
              <meshBasicMaterial color="#101318" />
            </mesh>
          </group>
        )
      })}

      {/* --- TOP MICRO-USB PORT --- */}
      <group position={[0, 2.02, -0.02]}>
        <mesh>
          <boxGeometry args={[0.92, 0.44, 0.42]} />
          <meshToonMaterial
            color={usbPulse ? '#7cd0ff' : '#b7bfc9'}
            gradientMap={assets.gradient}
          />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.64, 0.06, 0.2]} />
          <meshBasicMaterial color={usbPulse ? '#ffffff' : '#181a20'} />
        </mesh>
      </group>

      {/* --- BACK FACE (-Z): Real nRF52833 temp sensor, JST battery port, piezo speaker, reset --- */}
      {/* nRF52833 SoC (internal temperature sensor!) */}
      <group position={[-0.95, 0.35, -0.15]}>
        <mesh>
          <boxGeometry args={[0.96, 0.96, 0.1]} />
          <meshToonMaterial color="#121418" gradientMap={assets.gradient} />
        </mesh>
        <mesh position={[0, 0, -0.06]}>
          <boxGeometry args={[0.7, 0.7, 0.02]} />
          <meshBasicMaterial color="#4a5568" />
        </mesh>
        <mesh position={[0, 0.24, -0.075]}>
          <boxGeometry args={[0.24, 0.14, 0.02]} />
          <meshBasicMaterial color="#70e09f" />
        </mesh>
      </group>

      {/* White JST 2-pin battery connector */}
      <group position={[1.38, 1.05, -0.22]}>
        <mesh>
          <boxGeometry args={[0.92, 0.76, 0.34]} />
          <meshToonMaterial color="#f0ece3" gradientMap={assets.gradient} />
        </mesh>
        <mesh position={[0, -0.12, -0.18]}>
          <boxGeometry args={[0.5, 0.26, 0.04]} />
          <meshBasicMaterial color="#2f323b" />
        </mesh>
      </group>

      {/* v2 Piezo Speaker block */}
      <group position={[0.45, -0.35, -0.2]}>
        <mesh>
          <boxGeometry args={[1.15, 0.92, 0.24]} />
          <meshToonMaterial color="#2b2f38" gradientMap={assets.gradient} />
        </mesh>
        <mesh position={[0, 0, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 14]} />
          <meshToonMaterial color="#d9b24a" gradientMap={assets.gradient} />
        </mesh>
      </group>

      {/* Tactile reset button (back near USB) */}
      <group position={[-0.78, 1.38, -0.16]}>
        <mesh>
          <boxGeometry args={[0.42, 0.42, 0.12]} />
          <meshToonMaterial color="#b4bbc4" gradientMap={assets.gradient} />
        </mesh>
        <mesh position={[0, 0, -0.08]}>
          <boxGeometry args={[0.2, 0.2, 0.1]} />
          <meshToonMaterial color="#e04f3d" gradientMap={assets.gradient} />
        </mesh>
      </group>

      {/* Decorative PCB gold traces on back */}
      <mesh position={[-1.4, -0.55, -0.125]}>
        <boxGeometry args={[0.5, 0.42, 0.03]} />
        <meshBasicMaterial color="#3c7aa3" />
      </mesh>
    </group>
  )
}

/**
 * Low-resolution WebGL 3D BBC micro:bit v2 scaled cleanly with pixelated crispness.
 */
export function Microbit3D({
  width,
  height,
  scaleFactor = 3,
  rotationY,
  rotationX,
  matrixMode,
  blinkOn,
  p0Active,
  usbPulse,
}: Microbit3DProps) {
  return (
    <div
      style={{
        width: width * scaleFactor,
        height: height * scaleFactor,
        overflow: 'hidden',
        imageRendering: 'pixelated',
      }}
    >
      <div
        style={{
          width,
          height,
          transform: `scale(${scaleFactor})`,
          transformOrigin: 'top left',
          imageRendering: 'pixelated',
        }}
      >
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ position: [0, 0.1, 7.2], fov: 38 }}
          gl={{ antialias: false, alpha: true, preserveDrawingBuffer: true }}
          dpr={1}
        >
          <ambientLight intensity={1.15} color="#fff7e8" />
          <directionalLight position={[-4, 5, 6]} intensity={2.0} color="#ffedd1" />
          <directionalLight position={[4, -2, -5]} intensity={1.0} color="#9bc9e8" />
          <MicrobitMesh
            rotationY={rotationY}
            rotationX={rotationX}
            matrixMode={matrixMode}
            blinkOn={blinkOn}
            p0Active={p0Active}
            usbPulse={usbPulse}
          />
        </ThreeCanvas>
      </div>
    </div>
  )
}
