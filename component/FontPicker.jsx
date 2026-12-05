import Select from './Select.jsx'

// The UI font choices, the same in every app; JetBrains Mono is the default. The app sets the chosen
// font's `css` as --cb-font-mono on <html>. Titles (Tourney) and reading text (Inter) don't change.
// Each font needs its files in the app's brand.config.mjs (then `npm run brand:fonts`).
export const FONTS = [
  { id: 'jetbrains', name: 'JetBrains Mono', css: "'JetBrains Mono', ui-monospace, monospace" },
  { id: 'ibmplex', name: 'IBM Plex Mono', css: "'IBM Plex Mono', ui-monospace, monospace" },
  { id: 'roboto', name: 'Roboto Mono', css: "'Roboto Mono', ui-monospace, monospace" },
  { id: 'space', name: 'Space Mono', css: "'Space Mono', ui-monospace, monospace" },
  { id: 'courier', name: 'Courier New', css: "'Courier Prime', 'Courier New', monospace" },
]

export const fontCss = id => (FONTS.find(f => f.id === id) || FONTS[0]).css

// A brand dropdown listing each font written in itself.
export default function FontPicker({ value, onChange, className = 'cbs-select', style, ...rest }) {
  return (
    <Select
      className={className} style={{ ...style, fontFamily: fontCss(value) }} aria-label="Font" {...rest}
      value={value} onChange={onChange}
      options={FONTS.map(f => ({ value: f.id, label: f.name, style: { fontFamily: f.css } }))}
    />
  )
}
