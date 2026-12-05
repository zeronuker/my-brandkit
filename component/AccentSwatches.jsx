// The five accent choices, the same in every app. Styles: .cbsw in static/css/brand.css.
// `value` / onChange use the ids below (the app keeps its own saved name for the setting).
// `dark` / `light` are what each swatch shows; light mode uses the deeper shades, like the accent itself.
export const ACCENTS = [
  { id: 'gradient', name: 'ClaudeBorne', dark: 'linear-gradient(135deg, #3FE0C5, #3B8DFF 55%, #5B6BFF)', light: 'linear-gradient(135deg, #1CC2A3, #1F76E8 55%, #4554DA)' },
  { id: 'emerald', name: 'Emerald', dark: '#10d983', light: '#007d48' },
  { id: 'gold', name: 'Gold', dark: '#eab308', light: '#8c6a00' },
  { id: 'rose', name: 'Rose', dark: '#f43f5e', light: '#e10027' },
  { id: 'violet', name: 'Violet', dark: '#a855f7', light: '#7e22ce' },
]

export default function AccentSwatches({ value, onChange, label = 'Accent colour' }) {
  return (
    <div className="cbsw" role="group" aria-label={label}>
      {ACCENTS.map(a => (
        <button key={a.id} type="button" title={a.name} aria-label={a.name} aria-pressed={value === a.id} onClick={() => onChange(a.id)}>
          <i style={{ '--sw-d': a.dark, '--sw-l': a.light }} />
        </button>
      ))}
    </div>
  )
}
