import { BrandMark } from './BrandBanner'

// Shown at the top centre while the app's title bar is hidden; tapping it brings the bar back.
// inline: sits in the page flow (an app puts it inside a bar of its own) instead of floating over the content.
export default function TitleBarPill({ onShow, inline = false }) {
  return (
    <button type="button" className={`cb-titlebar-pill${inline ? ' cb-titlebar-pill--inline' : ''}`}
      aria-label="Show title bar" onClick={onShow}>
      <BrandMark size={30} />
    </button>
  )
}
