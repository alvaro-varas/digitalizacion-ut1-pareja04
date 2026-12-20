import { useState } from 'react'
import { ArrowUpRight, BookOpen } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { UnitEntry } from '../../types/content'

interface CheeseWheelSelectorProps {
  entries: UnitEntry[]
}

const CENTER = 140
const RADIUS = 108
const INNER_HOLE_RADIUS = 16
const LABEL_RADIUS = 72

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  }
}

function describeWedge(cx: number, cy: number, radius: number, startAngle: number, endAngle: number): string {
  const span = endAngle - startAngle
  if (span >= 359.99) {
    return [
      `M ${cx} ${cy - radius}`,
      `A ${radius} ${radius} 0 1 1 ${cx} ${cy + radius}`,
      `A ${radius} ${radius} 0 1 1 ${cx} ${cy - radius}`,
      'Z',
    ].join(' ')
  }
  const start = polarToCartesian(cx, cy, radius, endAngle)
  const end = polarToCartesian(cx, cy, radius, startAngle)
  const largeArc = span <= 180 ? '0' : '1'
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y} Z`
}

function getSliceLabel(entry: UnitEntry, compact = false): string {
  if (entry.number === 0) return compact ? '00' : 'README'
  return `UT${entry.number}`
}

export function CheeseWheelSelector({ entries }: CheeseWheelSelectorProps) {
  const navigate = useNavigate()
  const [activeIndex, setActiveIndex] = useState(0)

  if (entries.length === 0) return null

  const safeIndex = Math.min(activeIndex, entries.length - 1)
  const activeEntry = entries[safeIndex]
  if (!activeEntry) return null
  const sliceAngle = 360 / entries.length
  const compactLabels = entries.length > 6
  const labelRadius = entries.length > 6 ? 78 : LABEL_RADIUS
  const labelFontSize = entries.length > 8 ? 10 : entries.length > 6 ? 11 : 13

  return (
    <div className="cheese-selector" aria-label="Selector interactivo de documentos en rueda de queso">
      <div className="cheese-selector__wheel-box">
        <svg
          className="cheese-selector__svg"
          viewBox="0 0 280 280"
          role="group"
          aria-label="Rueda de queso con las unidades del proyecto"
        >
          <circle className="cheese-selector__rind" cx={CENTER} cy={CENTER} r={RADIUS + 10} />

          {entries.map((entry, index) => {
            const startAngle = index * sliceAngle
            const endAngle = startAngle + sliceAngle
            const midAngle = startAngle + sliceAngle / 2
            const isActive = index === safeIndex
            const offset = polarToCartesian(0, 0, isActive ? 10 : 0, midAngle)
            const labelPos = polarToCartesian(CENTER, CENTER, labelRadius, midAngle)
            const sliceLabel = getSliceLabel(entry, compactLabels)
            const fullLabel = getSliceLabel(entry, false)

            return (
              <g
                key={entry.id}
                className={`cheese-selector__slice ${isActive ? 'is-active' : ''}`}
                style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
                role="button"
                tabIndex={0}
                aria-label={`Abrir ${fullLabel}: ${entry.title}`}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => navigate(`/docs/${entry.id}`)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    navigate(`/docs/${entry.id}`)
                  }
                }}
              >
                <path
                  className="cheese-selector__wedge"
                  d={describeWedge(CENTER, CENTER, RADIUS, startAngle, endAngle)}
                />
                <circle
                  className="cheese-selector__eye"
                  cx={polarToCartesian(CENTER, CENTER, RADIUS * 0.48, startAngle + sliceAngle * 0.34).x}
                  cy={polarToCartesian(CENTER, CENTER, RADIUS * 0.48, startAngle + sliceAngle * 0.34).y}
                  r={4.2}
                />
                <circle
                  className="cheese-selector__eye"
                  cx={polarToCartesian(CENTER, CENTER, RADIUS * 0.82, startAngle + sliceAngle * 0.68).x}
                  cy={polarToCartesian(CENTER, CENTER, RADIUS * 0.82, startAngle + sliceAngle * 0.68).y}
                  r={3.1}
                />
                <text
                  className="cheese-selector__label"
                  x={labelPos.x}
                  y={labelPos.y}
                  style={{ fontSize: `${labelFontSize}px` }}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {sliceLabel}
                </text>
              </g>
            )
          })}

          <circle
            className="cheese-selector__deadzone"
            cx={CENTER}
            cy={CENTER}
            r={INNER_HOLE_RADIUS + 8}
            aria-hidden="true"
            onClick={(event) => event.stopPropagation()}
          />
          <circle
            className="cheese-selector__core"
            cx={CENTER}
            cy={CENTER}
            r={INNER_HOLE_RADIUS}
            aria-hidden="true"
            onClick={(event) => event.stopPropagation()}
          />
        </svg>
      </div>

      <div className="cheese-selector__panel" aria-live="polite">
        <p className="cheese-selector__eyebrow">
          <BookOpen size={15} aria-hidden="true" />
          <span>Porción seleccionada · {getSliceLabel(activeEntry)}</span>
        </p>
        <h3>{activeEntry.title}</h3>
        <p>{activeEntry.description}</p>
        <div className="cheese-selector__actions">
          <button
            type="button"
            className="action-link"
            onClick={() => navigate(`/docs/${activeEntry.id}`)}
          >
            Abrir porción <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
        <p className="cheese-selector__hint">
          Pasa el cursor o usa el tabulador sobre el queso para elegir una unidad y haz clic para entrar.
        </p>
      </div>
    </div>
  )
}
