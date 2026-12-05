import { useEffect, useState } from 'react'

// The drawn loader for eLogbook and eDoc, in the same style as Super App's own loaders: a line drawing
// in the accent colour, a status line, and step tags that light up in turn. Styles: .cbld-* in
// static/css/brand.css. The steps are a cosmetic pace (one every `stepMs`), not real progress:
// the last one stays lit until the app removes the loader. No message = the drawing (and steps) only. The drawing stops moving when animations are off.
//   <DrawnLoader art="book" message="Loading your logbook" steps={['SIGN IN', 'FLIGHTS', 'TOTALS', 'READY']} />
// art: 'book' (logbook pages filling) | 'sync' (phone <-> cloud) | 'docscan' (document being read) | 'copy' (file between folders)

const row = (d, delay, cls = 'cbld-row') => (
  <path key={d} d={d} pathLength="1" strokeDasharray="1" strokeWidth="2" strokeLinecap="round" className={cls} style={{ animationDelay: delay + 's' }} />
)
const along = (path, extra) => ({ offsetPath: `path('${path}')`, ...extra })
const FACE = 'var(--cb-surface-1)'

const ART = {
  book: (
    <svg viewBox="0 0 160 110" aria-hidden="true">
      <path d="M80 22 Q56 12 22 16 V92 Q56 88 80 98 Q104 88 138 92 V16 Q104 12 80 22Z" fill={FACE} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M80 22 V98" opacity=".5" />
      {[0, 1, 2, 3, 4].map(i => row(`M32 ${34 + i * 11} H70`, i * 0.18))}
      {[0, 1, 2, 3, 4].map(i => row(`M90 ${34 + i * 11} H${128 - ((i * 13) % 20)}`, 0.9 + i * 0.18))}
    </svg>
  ),
  sync: (
    <>
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <rect x="10" y="40" width="30" height="50" rx="3" fill={FACE} strokeWidth="1.6" />
        <path d="M21 84h8" opacity=".6" />
        <path d="M112 60a14 14 0 0 1 2-28 18 18 0 0 1 34 6 12 12 0 0 1-2 22Z" fill={FACE} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M40 52 Q80 4 118 36" strokeDasharray="3 5" opacity=".45" />
        <path d="M128 64 Q100 106 40 76" strokeDasharray="3 5" opacity=".45" />
      </svg>
      <span className="cbld-mv cbld-dot cbld-fly" style={along('M 40 52 Q 80 4 118 36', { animationDuration: '1.6s' })} />
      <span className="cbld-mv cbld-dot cbld-fly" style={along('M 128 64 Q 100 106 40 76', { animationDuration: '1.6s', animationDelay: '.8s' })} />
    </>
  ),
  docscan: (
    <>
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <path d="M52 6h42l16 16v82H52Z" fill={FACE} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M94 6v16h16" strokeWidth="1.6" />
        {[0, 1, 2, 3, 4, 5].map(i => (
          <path key={i} d={`M62 ${34 + i * 11} H${100 - (i % 3) * 10}`} pathLength="1" strokeDasharray="1" strokeWidth="2" strokeLinecap="round"
            className="cbld-row" style={{ animationDuration: '2.4s', animationDelay: i * 0.2 + 's' }} />
        ))}
      </svg>
      <span className="cbld-bar" style={{ left: 44, width: 74, top: 10, '--h': '88px' }} />
    </>
  ),
  copy: (
    <>
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <path d="M8 62h12l4 5h18v27H8Z" fill={FACE} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M118 62h12l4 5h18v27h-34Z" fill={FACE} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M26 58 Q80 -4 134 58" strokeDasharray="3 5" opacity=".3" />
        {row('M26 58 Q80 -4 134 58', 0, 'cbld-draw')}
      </svg>
      <span className="cbld-mv cbld-fly" style={along('M 26 58 Q 80 -4 134 58', { width: 20, height: 20, margin: '-10px 0 0 -10px', filter: 'drop-shadow(0 0 4px var(--cb-accent))' })}>
        <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill="none" aria-hidden="true">
          <path d="M6 2h8l4 4v16H6z" fill="var(--cb-surface-2)" />
          <path d="M14 2v4h4" />
        </svg>
      </span>
    </>
  ),
}

export default function DrawnLoader({ art = 'book', message, steps = [], stepMs = 900, className = '', style }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (step >= steps.length - 1) return undefined
    const t = setTimeout(() => setStep(s => s + 1), stepMs)
    return () => clearTimeout(t)
  }, [step, steps.length, stepMs])

  return (
    <div className={'cbld ' + className} style={style} role="status" aria-label={message}>
      <div className="cbld-art">{ART[art]}</div>
      {message && <div className="cbld-msg" aria-hidden="true">{message}{steps[step] ? ` ${steps[step]}…` : '…'}</div>}
      {steps.length > 0 && (
        <div className="cbld-chips" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s} className={'cbld-chip' + (i < step ? ' done' : i === step ? ' now' : '')}><i />{s}</span>
          ))}
        </div>
      )}
    </div>
  )
}
