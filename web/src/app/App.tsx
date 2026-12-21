import { lazy, Suspense, useEffect, useRef } from 'react'
import { MotionConfig } from 'motion/react'
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { ContentProvider } from '../contexts/ContentContext'
import { ThemeProvider } from '../contexts/ThemeContext'
import { useContent } from '../contexts/useContent'
import SiteShell from '../components/layout/SiteShell'
import { FragmentLoader } from '../components/motion'

const DocsPage = lazy(() => import('../components/docs/DocsPage'))
const DownloadsPage = lazy(() => import('../components/downloads/DownloadsPage'))
const HomePage = lazy(() => import('../components/home/HomePage'))
const ModelViewer = lazy(() => import('../components/viewer/ModelViewer'))
const MonitorPage = lazy(() => import('../components/monitor/MonitorPage'))
const VideosPage = lazy(() => import('../components/videos/VideosPage'))

function ContentUnavailable() {
  const { loading, error } = useContent()
  if (loading) {
    return (
      <div className="page-content docs-message">
        <FragmentLoader variant="section" label="Preparando el índice del proyecto…" />
      </div>
    )
  }
  return (
    <div className="page-content docs-message" role="alert">
      <h1>No se pudo abrir el contenido.</h1>
      <p>{error ?? 'El índice del sitio no está disponible.'}</p>
      <Link to="/">Volver al inicio</Link>
    </div>
  )
}

const ROUTE_TITLE_IDS: Record<string, string> = {
  '/': 'home-title',
  '/docs': 'docs-title',
  '/downloads': 'downloads-title',
  '/lab': 'lab-title',
  '/monitor': 'monitor-title',
  '/videos': 'videos-title',
}

function ScrollManager() {
  const { pathname } = useLocation()
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const headingId = ROUTE_TITLE_IDS[pathname] ?? (pathname.startsWith('/docs/') ? 'docs-title' : undefined)
    if (!headingId) return
    const frame = window.requestAnimationFrame(() => {
      const heading = document.getElementById(headingId)
      if (heading && typeof heading.focus === 'function') {
        heading.setAttribute('tabindex', '-1')
        heading.focus({ preventScroll: true })
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [pathname])

  return null
}

function AppRoutes() {
  const { loading, error } = useContent()
  return (
    <SiteShell>
      <ScrollManager />
      <Suspense
        fallback={
          <div className="page-content docs-message">
            <FragmentLoader variant="section" label="Abriendo la sección…" />
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/docs" element={loading || error ? <ContentUnavailable /> : <DocsPage />} />
          <Route path="/docs/:unitId" element={loading || error ? <ContentUnavailable /> : <DocsPage />} />
          <Route path="/downloads" element={loading || error ? <ContentUnavailable /> : <DownloadsPage />} />
          <Route path="/lab" element={loading || error ? <ContentUnavailable /> : <ModelViewer />} />
          <Route path="/monitor" element={loading || error ? <ContentUnavailable /> : <MonitorPage />} />
          <Route path="/videos" element={loading || error ? <ContentUnavailable /> : <VideosPage />} />
          <Route path="*" element={<div className="page-content docs-message"><h1>Página no encontrada.</h1><Link to="/">Volver al inicio</Link></div>} />
        </Routes>
      </Suspense>
    </SiteShell>
  )
}

export default function App() {
  return (
    <HashRouter>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <ContentProvider>
            <AppRoutes />
          </ContentProvider>
        </ThemeProvider>
      </MotionConfig>
    </HashRouter>
  )
}
