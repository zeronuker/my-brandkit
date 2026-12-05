// The fine text-size slider, the same in every app. Styles: .cbrange in static/css/brand.css.
// Works in whatever unit the app saves (a zoom like 1.13, or pixels like 14); `format` writes
// the value shown beside it (default: a zoom shown as a percentage).
export default function SizeSlider({ value, onChange, min = 0.85, max = 1.3, step = 0.01, format = v => Math.round(v * 100) + '%', label = 'Text size' }) {
  const p = ((value - min) / (max - min)) * 100
  return (
    <div className="cbrange">
      <input
        type="range" min={min} max={max} step={step} value={value}
        aria-label={label} aria-valuetext={format(value)} style={{ '--p': p + '%' }}
        onChange={e => onChange(Number(e.target.value))}
      />
      <output aria-hidden="true">{format(value)}</output>
    </div>
  )
}
