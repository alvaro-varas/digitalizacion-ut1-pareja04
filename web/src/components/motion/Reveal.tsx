import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]

export interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  duration?: number
  distance?: number
  immediate?: boolean
}

export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.42,
  distance = 16,
  immediate = false,
}: RevealProps) {
  const shouldReduceMotion = usePrefersReducedMotion()
  const hiddenTransform = shouldReduceMotion ? 'translateY(0px)' : `translateY(${distance}px)`

  const initial = { opacity: 0, transform: hiddenTransform }
  const visible = { opacity: 1, transform: 'translateY(0px)' }
  const transition = {
    duration: shouldReduceMotion ? 0.2 : duration,
    delay: shouldReduceMotion ? 0 : delay,
    ease: EASE_OUT,
  }

  return (
    <motion.div
      className={className}
      initial={initial}
      {...(immediate
        ? { animate: visible }
        : { whileInView: visible, viewport: { once: true, amount: 'some' } })}
      transition={transition}
    >
      {children}
    </motion.div>
  )
}
