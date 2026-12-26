import { BookOpen, Clapperboard, Clock, Subtitles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useContent } from '../../contexts/useContent'
import { Reveal, StaggerGroup, StaggerItem } from '../motion'
import './VideosPage.css'

interface VideoMeta {
  durationLabel: string
  subtitleLabel: string
}

const VIDEO_META_BY_UNIT: Record<string, VideoMeta> = {
  'ut1-it-ot': {
    durationLabel: '58 s',
    subtitleLabel: 'Español (es-ES)',
  },
  'ut2-thd-microbit': {
    durationLabel: '1 min 17 s',
    subtitleLabel: 'Español (es-ES)',
  },
  'ut3-cloud-dashboard': {
    durationLabel: '1 min 12 s',
    subtitleLabel: 'Español (es-ES)',
  },
}

export default function VideosPage() {
  const { manifest } = useContent()
  const base = import.meta.env.BASE_URL
  const units = (manifest?.units ?? [])
    .filter((unit) => unit.id in VIDEO_META_BY_UNIT)
    .sort((a, b) => a.order - b.order)

  return (
    <section className="page-content videos-page" aria-labelledby="videos-title">
      <Reveal immediate distance={12}>
        <header className="videos-hero">
          <p className="videos-eyebrow">
            <Clapperboard size={14} aria-hidden="true" />
            Resúmenes pixel art · 1080p
          </p>
          <h1 id="videos-title">Vídeos pixel art del proyecto.</h1>
          <p>
            Paquito (el ratón profesor) y Jorgito (el gato curioso) explican cada unidad
            con los datos reales, diagramas y código de Quesería Artesanal Montes de Zamora.
          </p>
        </header>
      </Reveal>

      {units.length === 0 ? (
        <div className="videos-empty">
          <p>No se encontraron vídeos asociados a las unidades detectadas.</p>
        </div>
      ) : (
        <StaggerGroup className="videos-grid" immediate stagger={0.08}>
          {units.map((unit) => {
            const meta = VIDEO_META_BY_UNIT[unit.id]
            if (!meta) return null
            const videoUrl = `${base}videos/${unit.id}.mp4`
            const posterUrl = `${base}videos/${unit.id}-poster.webp`
            const vttUrl = `${base}videos/${unit.id}.vtt`

            return (
              <StaggerItem key={unit.id} distance={16}>
                <article className="videos-card">
                  <div className="videos-card__frame">
                    <video
                      className="videos-card__player"
                      controls
                      preload="metadata"
                      playsInline
                      poster={posterUrl}
                      aria-label={`Vídeo resumen de UT${unit.number}: ${unit.title}`}
                    >
                      <source src={videoUrl} type="video/mp4" />
                      <track
                        kind="subtitles"
                        srcLang="es"
                        label="Español"
                        src={vttUrl}
                        default
                      />
                      Tu navegador no admite reproducción de vídeo HTML5.
                    </video>
                  </div>

                  <div className="videos-card__body">
                    <div className="videos-card__meta">
                      <span className="videos-card__badge">UT{unit.number}</span>
                      <span>
                        <Clock size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} />
                        {meta.durationLabel}
                      </span>
                      <span>
                        <Subtitles size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} />
                        {meta.subtitleLabel}
                      </span>
                    </div>

                    <h2>{unit.title}</h2>
                    <p>{unit.description}</p>

                    <div className="videos-card__actions">
                      <Link className="videos-card__link" to={`/docs/${unit.id}`}>
                        <BookOpen size={16} aria-hidden="true" />
                        Abrir README de UT{unit.number}
                      </Link>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            )
          })}
        </StaggerGroup>
      )}
    </section>
  )
}
