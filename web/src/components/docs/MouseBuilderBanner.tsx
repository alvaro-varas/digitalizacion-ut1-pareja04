interface MouseBuilderBannerProps {
  documentKey: string
}

function MouseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 56 32"
      width="44"
      height="25"
      aria-hidden="true"
    >
      <path className="mouse-svg__tail" d="M4 22 C -1 18, 2 10, 8 15" fill="none" />
      <ellipse className="mouse-svg__body" cx="22" cy="20" rx="13" ry="8" />
      <circle className="mouse-svg__ear" cx="30" cy="12" r="4.5" />
      <circle className="mouse-svg__ear-inner" cx="30" cy="12" r="2.2" />
      <ellipse className="mouse-svg__body" cx="34" cy="19" rx="7" ry="5.5" />
      <circle className="mouse-svg__nose" cx="41" cy="19" r="1.6" />
      <circle className="mouse-svg__eye" cx="35.5" cy="17.5" r="1.2" />
      <polygon className="mouse-svg__cheese" points="16,12 28,6 30,13" />
      <circle className="mouse-svg__cheese-hole" cx="24" cy="10.5" r="1.3" />
    </svg>
  )
}

export function MouseBuilderBanner({ documentKey }: MouseBuilderBannerProps) {
  return (
    <div key={documentKey} className="mouse-strip" aria-hidden="true">
      <div className="mouse-builder__track">
        <MouseIcon className="mouse-builder__runner mouse-builder__runner--1" />
        <MouseIcon className="mouse-builder__runner mouse-builder__runner--2" />
        <div className="mouse-builder__cheese-pile">
          <span className="mouse-builder__crumb mouse-builder__crumb--1" />
          <span className="mouse-builder__crumb mouse-builder__crumb--2" />
          <span className="mouse-builder__crumb mouse-builder__crumb--3" />
        </div>
      </div>
    </div>
  )
}
