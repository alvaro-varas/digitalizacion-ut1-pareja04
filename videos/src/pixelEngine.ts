export type ClipMode = 'all' | 'opaque' | 'empty'

export interface RleRect {
  x: number
  y: number
  w: number
  fill: string
}

const BAYER_2X2 = [
  [0, 2],
  [3, 1],
]

/**
 * Deterministic integer-grid pixel canvas inspired by pixel-art-studio.
 * Produces horizontal run-length <rect> arrays so Remotion renders true 1x crisp pixels fast.
 */
export class PixelCanvas {
  readonly width: number
  readonly height: number
  private readonly pixels: Array<string | null>

  constructor(width: number, height: number) {
    this.width = Math.round(width)
    this.height = Math.round(height)
    this.pixels = new Array<string | null>(this.width * this.height).fill(null)
  }

  private idx(x: number, y: number): number {
    return y * this.width + x
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height
  }

  get(x: number, y: number): string | null {
    const ix = Math.round(x)
    const iy = Math.round(y)
    if (!this.inBounds(ix, iy)) return null
    return this.pixels[this.idx(ix, iy)]
  }

  set(x: number, y: number, color: string | null, clip: ClipMode = 'all'): void {
    const ix = Math.round(x)
    const iy = Math.round(y)
    if (!this.inBounds(ix, iy)) return
    const index = this.idx(ix, iy)
    const existing = this.pixels[index]
    if (clip === 'opaque' && existing === null) return
    if (clip === 'empty' && existing !== null) return
    this.pixels[index] = color
  }

  rect(x: number, y: number, w: number, h: number, color: string | null, clip: ClipMode = 'all'): void {
    const x0 = Math.round(x)
    const y0 = Math.round(y)
    const x1 = x0 + Math.round(w)
    const y1 = y0 + Math.round(h)
    for (let py = y0; py < y1; py += 1) {
      for (let px = x0; px < x1; px += 1) {
        this.set(px, py, color, clip)
      }
    }
  }

  roundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string | null,
    clip: ClipMode = 'all',
  ): void {
    const x0 = Math.round(x)
    const y0 = Math.round(y)
    const rw = Math.round(w)
    const rh = Math.round(h)
    const rr = Math.max(0, Math.round(r))
    for (let py = 0; py < rh; py += 1) {
      for (let px = 0; px < rw; px += 1) {
        let inside = true
        if (px < rr && py < rr) {
          inside = (rr - px - 0.5) ** 2 + (rr - py - 0.5) ** 2 <= rr ** 2
        } else if (px >= rw - rr && py < rr) {
          inside = (px - (rw - rr) + 0.5) ** 2 + (rr - py - 0.5) ** 2 <= rr ** 2
        } else if (px < rr && py >= rh - rr) {
          inside = (rr - px - 0.5) ** 2 + (py - (rh - rr) + 0.5) ** 2 <= rr ** 2
        } else if (px >= rw - rr && py >= rh - rr) {
          inside = (px - (rw - rr) + 0.5) ** 2 + (py - (rh - rr) + 0.5) ** 2 <= rr ** 2
        }
        if (inside) this.set(x0 + px, y0 + py, color, clip)
      }
    }
  }

  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: string | null,
    clip: ClipMode = 'all',
  ): void {
    const x0 = Math.floor(cx - rx)
    const x1 = Math.ceil(cx + rx)
    const y0 = Math.floor(cy - ry)
    const y1 = Math.ceil(cy + ry)
    const invRx2 = 1 / Math.max(0.25, rx * rx)
    const invRy2 = 1 / Math.max(0.25, ry * ry)
    for (let py = y0; py <= y1; py += 1) {
      for (let px = x0; px <= x1; px += 1) {
        const dx = px - cx
        const dy = py - cy
        if (dx * dx * invRx2 + dy * dy * invRy2 <= 1) {
          this.set(px, py, color, clip)
        }
      }
    }
  }

  circle(cx: number, cy: number, r: number, color: string | null, clip: ClipMode = 'all'): void {
    this.ellipse(cx, cy, r, r, color, clip)
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string | null, clip: ClipMode = 'all'): void {
    let ix0 = Math.round(x0)
    let iy0 = Math.round(y0)
    const ix1 = Math.round(x1)
    const iy1 = Math.round(y1)
    const dx = Math.abs(ix1 - ix0)
    const sx = ix0 < ix1 ? 1 : -1
    const dy = -Math.abs(iy1 - iy0)
    const sy = iy0 < iy1 ? 1 : -1
    let err = dx + dy
    while (true) {
      this.set(ix0, iy0, color, clip)
      if (ix0 === ix1 && iy0 === iy1) break
      const e2 = 2 * err
      if (e2 >= dy) {
        err += dy
        ix0 += sx
      }
      if (e2 <= dx) {
        err += dx
        iy0 += sy
      }
    }
  }

  thickLine(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    radius: number,
    color: string | null,
    clip: ClipMode = 'all',
  ): void {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps
      this.circle(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), radius, color, clip)
    }
  }

  ditherRect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    ratio = 0.5,
    clip: ClipMode = 'opaque',
  ): void {
    const x0 = Math.round(x)
    const y0 = Math.round(y)
    for (let py = y0; py < y0 + Math.round(h); py += 1) {
      for (let px = x0; px < x0 + Math.round(w); px += 1) {
        const threshold = (BAYER_2X2[py & 1][px & 1] + 0.5) / 4
        if (ratio > threshold) this.set(px, py, color, clip)
      }
    }
  }

  polyFill(points: Array<[number, number]>, color: string | null, clip: ClipMode = 'all'): void {
    if (points.length < 3) return
    let minY = this.height
    let maxY = 0
    for (const [, y] of points) {
      minY = Math.min(minY, Math.floor(y))
      maxY = Math.max(maxY, Math.ceil(y))
    }
    minY = Math.max(0, minY)
    maxY = Math.min(this.height - 1, maxY)

    for (let py = minY; py <= maxY; py += 1) {
      const scanY = py + 0.5
      const intersections: number[] = []
      for (let i = 0; i < points.length; i += 1) {
        const [x1, y1] = points[i]
        const [x2, y2] = points[(i + 1) % points.length]
        if ((y1 <= scanY && y2 > scanY) || (y2 <= scanY && y1 > scanY)) {
          const t = (scanY - y1) / (y2 - y1)
          intersections.push(x1 + t * (x2 - x1))
        }
      }
      intersections.sort((a, b) => a - b)
      for (let i = 0; i + 1 < intersections.length; i += 2) {
        const startX = Math.max(0, Math.round(intersections[i]))
        const endX = Math.min(this.width - 1, Math.round(intersections[i + 1]))
        for (let px = startX; px <= endX; px += 1) {
          this.set(px, py, color, clip)
        }
      }
    }
  }

  /**
   * 1px cardinal outside outline with optional lighter color on top-left lit edges.
   */
  outlineOutside(darkColor: string, litEdgeColor?: string): void {
    const toPaint: Array<{ x: number; y: number; color: string }> = []
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) {
        if (this.pixels[this.idx(x, y)] !== null) continue
        const hasDown = y + 1 < this.height && this.pixels[this.idx(x, y + 1)] !== null
        const hasUp = y - 1 >= 0 && this.pixels[this.idx(x, y - 1)] !== null
        const hasRight = x + 1 < this.width && this.pixels[this.idx(x + 1, y)] !== null
        const hasLeft = x - 1 >= 0 && this.pixels[this.idx(x - 1, y)] !== null
        if (!hasDown && !hasUp && !hasRight && !hasLeft) continue
        const isTopLeftEdge = (hasDown || hasRight) && !hasUp && !hasLeft
        toPaint.push({
          x,
          y,
          color: litEdgeColor && isTopLeftEdge ? litEdgeColor : darkColor,
        })
      }
    }
    for (const p of toPaint) {
      this.pixels[this.idx(p.x, p.y)] = p.color
    }
  }

  /**
   * Replaces interior edge pixels (1px inside silhouette on top-left side) for softer selout.
   */
  softenTopLeftRim(color: string): void {
    const toPaint: Array<{ x: number; y: number }> = []
    for (let y = 1; y < this.height - 1; y += 1) {
      for (let x = 1; x < this.width - 1; x += 1) {
        const cur = this.pixels[this.idx(x, y)]
        if (cur === null) continue
        if (this.pixels[this.idx(x, y - 1)] === null && this.pixels[this.idx(x - 1, y)] === null) {
          toPaint.push({ x, y })
        }
      }
    }
    for (const p of toPaint) {
      this.pixels[this.idx(p.x, p.y)] = color
    }
  }

  toRleRects(): RleRect[] {
    const rects: RleRect[] = []
    for (let y = 0; y < this.height; y += 1) {
      let x = 0
      while (x < this.width) {
        const fill = this.pixels[this.idx(x, y)]
        if (fill === null) {
          x += 1
          continue
        }
        let w = 1
        while (x + w < this.width && this.pixels[this.idx(x + w, y)] === fill) {
          w += 1
        }
        rects.push({ x, y, w, fill })
        x += w
      }
    }
    return rects
  }
}
