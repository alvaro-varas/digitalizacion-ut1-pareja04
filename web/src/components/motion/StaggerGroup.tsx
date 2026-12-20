import { Children, createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]

interface StaggerContextValue {
  isVisible: boolean
  delay: number
}

const StaggerContext = createContext<StaggerContextValue | null>(null)

export interface StaggerGroupProps {
  children: ReactNode
  className?: string
  stagger?: number
  delayChildren?: number
  immediate?: boolean
}

export interface StaggerItemProps {
  children: ReactNode
  className?: string
  distance?: number
  duration?: number
}

export function StaggerGroup({
  children,
  className,
  stagger = 0.06,
  delayChildren = 0,
  immediate = false,
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(
    () => immediate || typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function',
  )

  useEffect(() => {
    if (immediate || inView) return
    const element = ref.current
    if (!element || typeof window.IntersectionObserver !== 'function') {
      return
    }
    const observer = new window.IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [immediate, inView])

  const isVisible = immediate || inView
  const items = Children.toArray(children)

  return (
    <div ref={ref} className={className}>
      {items.map((child, index) => (
        <StaggerContext.Provider
          key={
            typeof child === 'object' && child !== null && 'key' in child && child.key !== null
              ? child.key
              : index
          }
          value={{ isVisible, delay: delayChildren + index * stagger }}
        >
          {child}
        </StaggerContext.Provider>
      ))}
    </div>
  )
}

export function StaggerItem({
  children,
  className,
  distance = 14,
  duration = 0.36,
}: StaggerItemProps) {
  const context = useContext(StaggerContext)
  const shouldReduceMotion = usePrefersReducedMotion()

  const isVisible = context ? context.isVisible : true
  const delay = shouldReduceMotion || !context ? 0 : context.delay
  const hiddenTransform = shouldReduceMotion ? 'translateY(0px)' : `translateY(${distance}px)`

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, transform: hiddenTransform }}
      animate={
        isVisible
          ? { opacity: 1, transform: 'translateY(0px)' }
          : { opacity: 0, transform: hiddenTransform }
      }
      transition={{
        duration: shouldReduceMotion ? 0.18 : duration,
        delay,
        ease: EASE_OUT,
      }}
    >
      {children}
    </motion.div>
  )
}
