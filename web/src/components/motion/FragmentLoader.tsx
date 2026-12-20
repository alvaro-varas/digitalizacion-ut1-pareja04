import type { CSSProperties } from 'react'

export type FragmentLoaderVariant = 'viewer' | 'diagram' | 'section'

export interface FragmentLoaderProps {
  label: string
  variant?: FragmentLoaderVariant
  className?: string
  minHeight?: string
}

const CHEESE_WEDGES = [
  { id: 0, d: 'M32 32 L32 8 A24 24 0 0 1 52.78 20 Z' },
  { id: 1, d: 'M32 32 L52.78 20 A24 24 0 0 1 52.78 44 Z' },
  { id: 2, d: 'M32 32 L52.78 44 A24 24 0 0 1 32 56 Z' },
  { id: 3, d: 'M32 32 L32 56 A24 24 0 0 1 11.22 44 Z' },
  { id: 4, d: 'M32 32 L11.22 44 A24 24 0 0 1 11.22 20 Z' },
  { id: 5, d: 'M32 32 L11.22 20 A24 24 0 0 1 32 8 Z' },
] as const

export function FragmentLoader({
  label,
  variant = 'section',
  className,
  minHeight,
}: FragmentLoaderProps) {
  const style: CSSProperties | undefined = minHeight ? { minHeight } : undefined
  const classes = ['fragment-loader', `fragment-loader--${variant}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} style={style} role="status" aria-live="polite">
      <div className="cheese-wheel-wrap" aria-hidden="true">
        <svg className="cheese-wheel" viewBox="0 0 64 64" width="64" height="64">
          <circle className="cheese-wheel__rind" cx="32" cy="32" r="27" />
          <circle className="cheese-wheel__base" cx="32" cy="32" r="24" />
          {CHEESE_WEDGES.map((wedge) => (
            <path
              key={wedge.id}
              className={`cheese-wheel__wedge cheese-wheel__wedge--${wedge.id}`}
              d={wedge.d}
            />
          ))}
          <circle className="cheese-wheel__hole" cx="24" cy="24" r="2.6" />
          <circle className="cheese-wheel__hole" cx="41" cy="36" r="3.1" />
          <circle className="cheese-wheel__hole" cx="26" cy="43" r="2" />
          <circle className="cheese-wheel__core" cx="32" cy="32" r="2.4" />
        </svg>
      </div>
      <p className="fragment-loader__label">{label}</p>
    </div>
  )
}
