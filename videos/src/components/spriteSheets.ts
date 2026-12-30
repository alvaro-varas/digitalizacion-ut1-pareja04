export type JorgitoSpriteState =
  | 'idle'
  | 'walk'
  | 'speak'
  | 'push-door'
  | 'surprise'
  | 'curious'
  | 'happy'

export type PaquitoSpriteState =
  | 'idle'
  | 'walk'
  | 'speak'
  | 'point'
  | 'hat-pop'
  | 'think'
  | 'push-door'
  | 'wave'

export interface SpriteSheetMeta {
  /** Path relative to public/ for Remotion staticFile(). */
  src: string
  frameWidth: number
  frameHeight: number
  frames: number
  fps: number
  loop?: boolean
}

export const JORGITO_SPRITE_SHEETS: Record<JorgitoSpriteState, SpriteSheetMeta> = {
  idle: { src: 'sprites/jorgito-idle.png', frameWidth: 104, frameHeight: 104, frames: 4, fps: 4, loop: true },
  walk: { src: 'sprites/jorgito-walk.png', frameWidth: 104, frameHeight: 104, frames: 8, fps: 12, loop: true },
  speak: { src: 'sprites/jorgito-speak.png', frameWidth: 104, frameHeight: 104, frames: 4, fps: 8, loop: true },
  'push-door': { src: 'sprites/jorgito-push-door.png', frameWidth: 104, frameHeight: 104, frames: 6, fps: 10, loop: true },
  surprise: { src: 'sprites/jorgito-surprise.png', frameWidth: 104, frameHeight: 104, frames: 3, fps: 8, loop: false },
  curious: { src: 'sprites/jorgito-curious.png', frameWidth: 104, frameHeight: 104, frames: 4, fps: 5, loop: true },
  happy: { src: 'sprites/jorgito-happy.png', frameWidth: 104, frameHeight: 104, frames: 3, fps: 6, loop: true },
}

export const PAQUITO_SPRITE_SHEETS: Record<PaquitoSpriteState, SpriteSheetMeta> = {
  idle: { src: 'sprites/paquito-idle.png', frameWidth: 116, frameHeight: 116, frames: 4, fps: 4, loop: true },
  walk: { src: 'sprites/paquito-walk.png', frameWidth: 116, frameHeight: 116, frames: 8, fps: 12, loop: true },
  speak: { src: 'sprites/paquito-speak.png', frameWidth: 116, frameHeight: 116, frames: 4, fps: 8, loop: true },
  point: { src: 'sprites/paquito-point.png', frameWidth: 116, frameHeight: 116, frames: 8, fps: 8, loop: false },
  'hat-pop': { src: 'sprites/paquito-hat-pop.png', frameWidth: 116, frameHeight: 116, frames: 6, fps: 8, loop: true },
  think: { src: 'sprites/paquito-think.png', frameWidth: 116, frameHeight: 116, frames: 4, fps: 4, loop: true },
  'push-door': { src: 'sprites/paquito-push-door.png', frameWidth: 116, frameHeight: 116, frames: 6, fps: 10, loop: true },
  wave: { src: 'sprites/paquito-wave.png', frameWidth: 116, frameHeight: 116, frames: 4, fps: 6, loop: true },
}

export interface PointFrameSpec {
  frameIndex: number
  angleDeg: number
  /** Normalized wand tip coordinates (0..1) inside the 116x116 frame when flipX is false. */
  wandTipNorm: { x: number; y: number }
}

export const PAQUITO_POINT_FRAMES: PointFrameSpec[] = [
  { frameIndex: 0, angleDeg: 24, wandTipNorm: { x: 0.2414, y: 0.1638 } },
  { frameIndex: 1, angleDeg: 18, wandTipNorm: { x: 0.1983, y: 0.181 } },
  { frameIndex: 2, angleDeg: 12, wandTipNorm: { x: 0.1552, y: 0.1983 } },
  { frameIndex: 3, angleDeg: 6, wandTipNorm: { x: 0.1207, y: 0.2241 } },
  { frameIndex: 4, angleDeg: 0, wandTipNorm: { x: 0.0862, y: 0.25 } },
  { frameIndex: 5, angleDeg: -6, wandTipNorm: { x: 0.0517, y: 0.2845 } },
  { frameIndex: 6, angleDeg: -12, wandTipNorm: { x: 0.0431, y: 0.319 } },
  { frameIndex: 7, angleDeg: -18, wandTipNorm: { x: 0.0172, y: 0.3534 } },
]
