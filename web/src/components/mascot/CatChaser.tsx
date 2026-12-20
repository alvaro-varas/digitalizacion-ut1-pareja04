import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion'

export interface CatChaserProps {
  enabled: boolean
}

export function CatChaser({ enabled }: CatChaserProps) {
  const reducedMotion = usePrefersReducedMotion()
  const catRef = useRef<HTMLDivElement>(null)
  const [isSleeping, setIsSleeping] = useState(true)
  const active = enabled && !reducedMotion

  useEffect(() => {
    if (!active) return
    const el = catRef.current
    if (!el) return

    let catX = 64
    let catY = window.innerHeight - 104
    let targetX = catX
    let targetY = catY
    let facingLeft = false
    let sleeping = true
    let frameId = 0

    el.style.transform = `translate3d(${catX}px, ${catY}px, 0)`

    const handlePointerMove = (event: PointerEvent) => {
      targetX = event.clientX
      targetY = event.clientY
    }

    const step = () => {
      const dx = targetX - catX
      const dy = targetY - catY
      const dist = Math.hypot(dx, dy)

      if (dist > 56) {
        if (sleeping) {
          sleeping = false
          setIsSleeping(false)
        }
        const speed = Math.min(dist * 0.065, 5.4)
        catX += (dx / dist) * speed
        catY += (dy / dist) * speed
        if (Math.abs(dx) > 4) {
          facingLeft = dx < 0
        }
        el.style.transform = `translate3d(${catX - 20}px, ${catY - 18}px, 0) scaleX(${facingLeft ? -1 : 1})`
      } else if (!sleeping) {
        sleeping = true
        setIsSleeping(true)
      }

      frameId = window.requestAnimationFrame(step)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    frameId = window.requestAnimationFrame(step)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.cancelAnimationFrame(frameId)
    }
  }, [active])

  if (!active) return null

  return (
    <div
      ref={catRef}
      className={`cat-chaser ${isSleeping ? 'is-sleeping' : 'is-running'}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 36" width="42" height="32">
        <path className="cat-svg__tail" d="M8 22 C 2 16, 4 8, 10 10" fill="none" />
        <ellipse className="cat-svg__body" cx="22" cy="23" rx="12" ry="8" />
        <circle className="cat-svg__head" cx="34" cy="17" r="7.5" />
        <polygon className="cat-svg__ear" points="28,12 30,4 34,11" />
        <polygon className="cat-svg__ear" points="35,11 39,4 41,12" />
        <circle className="cat-svg__eye" cx="36.5" cy="16" r="1.2" />
        <circle className="cat-svg__nose" cx="40.5" cy="18.2" r="1.1" />
        <ellipse className="cat-svg__paw cat-svg__paw--back" cx="15" cy="30" rx="3.2" ry="2.2" />
        <ellipse className="cat-svg__paw cat-svg__paw--front" cx="29" cy="30" rx="3.2" ry="2.2" />
      </svg>
    </div>
  )
}
