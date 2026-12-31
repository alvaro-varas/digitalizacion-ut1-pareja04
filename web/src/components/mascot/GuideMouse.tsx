import { useEffect, useId, useRef, useState } from 'react'
import { Compass, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../../contexts/useTheme'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion'
import { CatChaser } from './CatChaser'

const CAT_STORAGE_KEY = 'queseria-cat-enabled'
const MASCOT_BASE = `${import.meta.env.BASE_URL}mascot/`
const MASCOT_LAYERS = {
  queseria: {
    variant: 'light',
    still: `${MASCOT_BASE}mouse-guide.webp`,
    anim: `${MASCOT_BASE}mouse-guide-anim.webp`,
  },
  dracula: {
    variant: 'dark',
    still: `${MASCOT_BASE}mouse-guide-dracula.webp`,
    anim: `${MASCOT_BASE}mouse-guide-dracula-anim.webp`,
  },
} as const

interface RouteHint {
  label: string
  message: string
}

function getRouteHint(pathname: string): RouteHint {
  if (pathname === '/') {
    return {
      label: 'Inicio',
      message: 'Aquí tienes el resumen del proyecto, los umbrales de la cámara y el acceso a cada unidad.',
    }
  }
  if (pathname === '/docs') {
    return {
      label: 'Documentación',
      message: 'Elige una porción del queso redondo para abrir su README completo.',
    }
  }
  if (pathname.startsWith('/docs/')) {
    return {
      label: 'Leyendo README',
      message: 'Usa el índice lateral o pulsa «Ampliar» en cualquier diagrama para verlo a pantalla completa.',
    }
  }
  if (pathname === '/downloads') {
    return {
      label: 'Descargas',
      message: 'Filtra por tipo o nombre para descargar los archivos originales de MakeCode, STL o G-code.',
    }
  }
  if (pathname === '/lab') {
    return {
      label: 'Laboratorio 3D',
      message: 'Arrastra para girar la carcasa STL, rueda del ratón para zoom y botones superiores para restablecer.',
    }
  }
  if (pathname === '/monitor') {
    return {
      label: 'Monitor UT3',
      message: 'Conecta la micro:bit v2 por USB o activa el modo simulación para probar la telemetría.',
    }
  }
  if (pathname === '/videos') {
    return {
      label: 'Vídeos',
      message: 'Paquito y Jorgito explican UT1, UT2 y UT3 en pixel art con subtítulos y datos reales del proyecto.',
    }
  }
  return {
    label: 'Guía',
    message: 'Usa los enlaces rápidos para volver a cualquier sección del proyecto.',
  }
}

const QUICK_LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/docs', label: 'Documentación' },
  { to: '/downloads', label: 'Descargas' },
  { to: '/lab', label: 'Laboratorio 3D' },
  { to: '/monitor', label: 'Monitor UT3' },
  { to: '/videos', label: 'Vídeos' },
] as const

function readInitialCatPreference(): boolean {
  try {
    return sessionStorage.getItem(CAT_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function GuideMouse() {
  const { pathname } = useLocation()
  const { theme } = useTheme()
  const mascot = MASCOT_LAYERS[theme]
  const reducedMotion = usePrefersReducedMotion()
  const panelId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [catEnabled, setCatEnabled] = useState(readInitialCatPreference)
  const [mascotError, setMascotError] = useState(false)

  const hint = getRouteHint(pathname)

  useEffect(() => {
    try {
      sessionStorage.setItem(CAT_STORAGE_KEY, String(catEnabled))
    } catch {
      // sessionStorage may be unavailable
    }
  }, [catEnabled])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('mousedown', onPointerDown)
    }
  }, [open])

  return (
    <>
      <CatChaser enabled={catEnabled} />
      <div className="guide-mouse" ref={containerRef}>
        {open && (
          <div
            id={panelId}
            className="guide-mouse__panel"
            role="dialog"
            aria-label="Ratón guía de navegación"
          >
            <div className="guide-mouse__header">
              <span className="guide-mouse__title">
                <Compass size={15} aria-hidden="true" />
                <span>{hint.label}</span>
              </span>
              <button
                type="button"
                className="guide-mouse__close"
                aria-label="Cerrar guía"
                onClick={() => setOpen(false)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
            <p className="guide-mouse__message">{hint.message}</p>
            <nav className="guide-mouse__links" aria-label="Accesos rápidos">
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={pathname === link.to ? 'is-current' : ''}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="guide-mouse__footer">
              <button
                type="button"
                className="guide-mouse__toggle"
                aria-pressed={catEnabled && !reducedMotion}
                disabled={reducedMotion}
                onClick={() => setCatEnabled((prev) => !prev)}
              >
                <span>Gato perseguidor:</span>
                <strong>{reducedMotion ? 'Pausado' : catEnabled ? 'ON' : 'OFF'}</strong>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          className="guide-mouse__fab"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? 'Ocultar ratón guía' : 'Abrir ratón guía de navegación'}
          onClick={() => setOpen((prev) => !prev)}
        >
          {mascotError ? (
            <svg viewBox="0 0 40 34" width="32" height="27" aria-hidden="true">
              <circle className="guide-svg__ear" cx="12" cy="10" r="6" />
              <circle className="guide-svg__ear" cx="28" cy="10" r="6" />
              <circle className="guide-svg__ear-inner" cx="12" cy="10" r="3" />
              <circle className="guide-svg__ear-inner" cx="28" cy="10" r="3" />
              <ellipse className="guide-svg__head" cx="20" cy="20" rx="12" ry="10" />
              <circle className="guide-svg__eye" cx="15.5" cy="18.5" r="1.7" />
              <circle className="guide-svg__eye" cx="24.5" cy="18.5" r="1.7" />
              <circle className="guide-svg__nose" cx="20" cy="22.5" r="2" />
            </svg>
          ) : (
            <span className="guide-mouse__mascot" aria-hidden="true">
              <picture
                className={`guide-mouse__mascot-layer guide-mouse__mascot-layer--${mascot.variant}`}
              >
                <source media="(prefers-reduced-motion: reduce)" srcSet={mascot.still} />
                <img
                  src={mascot.anim}
                  alt=""
                  width={40}
                  height={40}
                  decoding="async"
                  draggable={false}
                  onError={() => setMascotError(true)}
                />
              </picture>
            </span>
          )}
        </button>
      </div>
    </>
  )
}
