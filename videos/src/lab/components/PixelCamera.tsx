import type { ReactNode } from 'react'
import { Easing } from 'remotion'

export interface CameraTransform {
  scale: number
  tx: number
  ty: number
}

const EASE_IN_OUT = Easing.inOut(Easing.cubic)

const FRAME_W = 1920
const FRAME_H = 1080
const PIXEL_STEP = 3

function snapToStep(value: number): number {
  return Math.round(value / PIXEL_STEP) * PIXEL_STEP
}

function clampTranslate(value: number, frameSize: number, scale: number): number {
  const minT = Math.ceil((frameSize * (1 - scale)) / PIXEL_STEP) * PIXEL_STEP
  return Math.max(minT, Math.min(0, snapToStep(value)))
}

export interface ComputeCameraOptions {
  frame: number
  boardOpenFrame: number
  alertStart: number
  alertEnd: number
  focusX: number
  focusY: number
  zoomScale?: number
}

/**
 * Computes a grid-snapped camera transform that punches in around the alert
 * target during the alert window and stays strictly identity once the board opens.
 */
export function computePixelCamera({
  frame,
  boardOpenFrame,
  alertStart,
  alertEnd,
  focusX,
  focusY,
  zoomScale = 4 / 3,
}: ComputeCameraOptions): CameraTransform {
  if (frame >= boardOpenFrame) {
    return { scale: 1, tx: 0, ty: 0 }
  }

  const easeInEnd = alertStart + 12
  const easeOutStart = alertEnd - 12

  if (frame < alertStart || frame > alertEnd) {
    return { scale: 1, tx: 0, ty: 0 }
  }

  let amount = 1
  if (frame < easeInEnd) {
    amount = EASE_IN_OUT((frame - alertStart) / (easeInEnd - alertStart))
  } else if (frame > easeOutStart) {
    amount = 1 - EASE_IN_OUT((frame - easeOutStart) / (alertEnd - easeOutStart))
  }

  const scale = 1 + (zoomScale - 1) * amount
  const desiredTx = FRAME_W / 2 - focusX * scale
  const desiredTy = FRAME_H / 2 - focusY * scale

  // Subtle stepped shake during the initial alert hit (frames alertStart..alertStart+10)
  let shakeX = 0
  let shakeY = 0
  if (frame >= alertStart && frame <= alertStart + 10) {
    const phase = frame - alertStart
    shakeX = phase % 2 === 0 ? PIXEL_STEP : -PIXEL_STEP
    shakeY = phase % 3 === 0 ? PIXEL_STEP : 0
  }

  const tx = clampTranslate(desiredTx + shakeX, FRAME_W, scale)
  const ty = clampTranslate(desiredTy + shakeY, FRAME_H, scale)

  return { scale, tx, ty }
}

export interface PixelCameraProps {
  transform: CameraTransform
  children: ReactNode
}

export function PixelCamera({ transform, children }: PixelCameraProps) {
  const { scale, tx, ty } = transform
  const isIdentity = scale === 1 && tx === 0 && ty === 0

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: '0 0',
        transform: isIdentity ? undefined : `translate(${tx}px, ${ty}px) scale(${scale})`,
        imageRendering: 'pixelated',
        pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  )
}
