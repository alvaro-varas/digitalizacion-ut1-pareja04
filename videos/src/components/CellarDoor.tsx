export interface CellarDoorProps {
  /** 0 = fully closed (shows cellar-bg.png door as-is), 1 = open wide on left hinges */
  openProgress: number
}

/**
 * Physically hinged blue cold-room door aligned exactly over cellar-bg.png's doorway.
 * Reveals a lit interior corridor behind the opening and swings a matching riveted blue door leaf.
 */
export function CellarDoor({ openProgress }: CellarDoorProps) {
  const clamped = Math.max(0, Math.min(1, openProgress))
  if (clamped <= 0.01) return null

  // Exact doorway position inside 1920x1080 cellar-bg.png
  const left = 84
  const top = 338
  const width = 224
  const height = 560
  const swingDeg = clamped * 62

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* Soft warm-cool light beam emerging strictly from the real doorway opening */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        <polygon
          points={`${left + 6},${top + 14} ${left + width},${top + 24} ${left + width + 220 * clamped},960 ${left + 20},960`}
          fill={`rgba(220, 238, 252, ${0.26 * clamped})`}
        />
        <polygon
          points={`${left + width - 10},${top + 24} ${left + width + 320 * clamped},980 ${left + width - 20},980`}
          fill={`rgba(255, 244, 214, ${0.18 * clamped})`}
        />
      </svg>

      {/* Recessed lit doorway frame revealing bright outer corridor */}
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width,
          height,
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #eef6fc 0%, #c8dfef 55%, #a2bfd4 100%)',
          borderLeft: '10px solid #3c3128',
          borderTop: '10px solid #3c3128',
          borderRight: '8px solid #594a3d',
          boxShadow: 'inset 16px 0 28px rgba(32, 46, 58, 0.35)',
          perspective: 900,
        }}
      >
        {/* Distant corridor floor line & bright ceiling strip */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 62,
            background: 'linear-gradient(180deg, #fffdf4 0%, rgba(255,253,244,0) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 92,
            background: 'linear-gradient(180deg, #75624f 0%, #4d3c2e 100%)',
            borderTop: '4px solid #3b2d22',
          }}
        />

        {/* Swinging hinged blue steel-riveted door leaf */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: width - 10,
            height: height - 10,
            transformOrigin: 'left center',
            transform: `perspective(900px) rotateY(-${swingDeg}deg)`,
            background: 'linear-gradient(90deg, #4b6e87 0%, #5c84a1 50%, #476880 100%)',
            border: '6px solid #2b3f4f',
            boxShadow: 'inset -6px 0 0 #314b5e, 14px 0 24px rgba(14, 20, 26, 0.45)',
          }}
        >
          {/* Steel hinge straps matching cellar-bg.png */}
          {[78, 412].map((hy) => (
            <div
              key={hy}
              style={{
                position: 'absolute',
                left: 0,
                top: hy,
                width: 118,
                height: 22,
                backgroundColor: '#59504a',
                border: '3px solid #261f1b',
                borderRadius: '0 8px 8px 0',
              }}
            />
          ))}
          {/* Door handle latch */}
          <div
            style={{
              position: 'absolute',
              right: 26,
              top: 266,
              width: 34,
              height: 16,
              backgroundColor: '#69605a',
              border: '3px solid #241d19',
              borderRadius: 4,
            }}
          />
          {/* Subtle vertical rivets */}
          {[32, 120, 200, 310, 390, 480].map((ry) => (
            <div
              key={ry}
              style={{
                position: 'absolute',
                right: 12,
                top: ry,
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: '#2f4556',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
