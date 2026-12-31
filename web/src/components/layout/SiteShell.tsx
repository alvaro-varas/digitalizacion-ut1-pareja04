import { useEffect, useState, type PropsWithChildren } from 'react'
import { Activity, ArrowUp, BookOpen, Boxes, Clapperboard, Download, Moon, Sun } from 'lucide-react'
import { motion, useScroll, useSpring } from 'motion/react'
import { Link, NavLink } from 'react-router-dom'
import { useContent } from '../../contexts/useContent'
import { useTheme } from '../../contexts/useTheme'
import { GuideMouse, HeaderMouse } from '../mascot'
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion'

function CheeseMark() {
  return (
    <svg
      className="wordmark__mark"
      viewBox="0 0 28 28"
      width="24"
      height="24"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M14 14 L23.5 9.2 A10.6 10.6 0 0 1 24.4 16.4 Z" fill="var(--color-accent)" />
      <circle cx="9.5" cy="10.5" r="1.7" fill="var(--color-accent)" opacity="0.55" />
      <circle cx="10.5" cy="18.2" r="2.1" fill="var(--color-accent)" opacity="0.45" />
      <circle cx="17.2" cy="19.5" r="1.4" fill="var(--color-accent)" opacity="0.55" />
    </svg>
  )
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dracula'

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={`Cambiar al tema ${isDark ? 'artesanal' : 'oscuro Dracula'}`}
      onClick={toggleTheme}
    >
      <span className="theme-toggle__icon" aria-hidden="true">
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </span>
      <span>{isDark ? 'Artesanal' : 'Dracula'}</span>
    </button>
  )
}

export default function SiteShell({ children }: PropsWithChildren) {
  const { manifest } = useContent()
  const reducedMotion = usePrefersReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 14)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    if (typeof window.scrollTo === 'function') {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Saltar al contenido</a>
      <header className={`site-header${scrolled ? ' site-header--scrolled' : ''}`}>
        <div className="site-header__inner">
          <Link className="wordmark" to="/" aria-label="Quesería Montes de Zamora, inicio">
            <CheeseMark />
            <span>Montes de Zamora</span>
            <HeaderMouse />
          </Link>
          <nav className="site-nav" aria-label="Navegación principal">
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/docs">
              <BookOpen size={16} aria-hidden="true" />
              Documentación
            </NavLink>
            <NavLink to="/downloads">
              <Download size={16} aria-hidden="true" />
              Descargas
            </NavLink>
            <NavLink to="/lab">
              <Boxes size={16} aria-hidden="true" />
              Laboratorio 3D
            </NavLink>
            <NavLink to="/monitor">
              <Activity size={16} aria-hidden="true" />
              Monitor UT3
            </NavLink>
            <NavLink to="/videos" className="site-nav__videos">
              <Clapperboard size={16} aria-hidden="true" />
              Vídeos
            </NavLink>
            <ThemeToggle />
          </nav>
        </div>
        {!reducedMotion && (
          <motion.div
            className="site-header__progress"
            style={{ scaleX }}
            aria-hidden="true"
          />
        )}
      </header>

      <main id="main-content">
        <div className="route-stage">
          {children}
        </div>
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__grid">
            <div className="site-footer__brand">
              <Link className="wordmark" to="/">
                <CheeseMark />
                <span>Montes de Zamora</span>
              </Link>
              <p className="site-footer__credits">
                Proyecto integrador de Industria 4.0 e IoT, Pareja 04 · Fuentesaúco y Toro (Zamora).
              </p>
              <button
                type="button"
                className="site-footer__backtop"
                onClick={scrollToTop}
              >
                <ArrowUp size={15} aria-hidden="true" />
                <span>Volver arriba</span>
              </button>
            </div>

            <div className="site-footer__col">
              <h2 className="site-footer__heading">Secciones</h2>
              <nav className="site-footer__links" aria-label="Navegación del pie">
                <Link to="/">Inicio del proyecto</Link>
                <Link to="/docs">Explorar documentación</Link>
                <Link to="/monitor">Panel Monitor UT3</Link>
                <Link to="/lab">Visor 3D de carcasas</Link>
                <Link to="/videos">Ver vídeos pixel art</Link>
                <Link to="/downloads">Centro de descargas</Link>
              </nav>
            </div>

            <div className="site-footer__col">
              <h2 className="site-footer__heading">Proyecto y fuentes</h2>
              <nav className="site-footer__links" aria-label="Enlaces del proyecto">
                <a href={manifest?.repositoryUrl ?? 'https://github.com/alvaro-varas/digitalizacion-ut1-pareja04'} target="_blank" rel="noreferrer">
                  Repositorio original
                </a>
                <a href="https://makecode.microbit.org/" target="_blank" rel="noreferrer">
                  Editor MakeCode
                </a>
                <Link to="/docs/proyecto">README del proyecto</Link>
              </nav>
            </div>
          </div>

          <div className="site-footer__bottom">
            <span>Álvaro Varas y Camila Yomaira</span>
            <span>BBC micro:bit v2 · Web Serial · Chart.js · Supabase</span>
          </div>
        </div>
      </footer>
      <GuideMouse />
    </div>
  )
}
