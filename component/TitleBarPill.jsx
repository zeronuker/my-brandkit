import { BrandMark } from './BrandBanner'

// Shown at the top centre while the app's title bar is hidden; tapping it brings the bar back.
export default function TitleBarPill({ onShow }) {
  return (
    <button type="button" className="cb-titlebar-pill" aria-label="Show title bar" onClick={onShow}>
      <BrandMark size={30} />
    </button>
  )
}
