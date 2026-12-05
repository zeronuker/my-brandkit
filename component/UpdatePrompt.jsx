import { useEffect, useRef, useState } from 'react'
import ChamferFrame from './ChamferFrame.jsx'
import { useExit } from './motion.js'

const COUNTDOWN_SECONDS = 15

/**
 * Bottom-right card shown when a new service worker is waiting (a sheet along
 * the bottom on a phone). Never blocks the page — user keeps working underneath
 * it. A 15s countdown (number + depleting bar) auto-triggers the update if left
 * untouched; "Later" cancels the countdown and dismisses instead.
 *
 * `isBusy` (optional) is checked only at the moment the countdown expires —
 * it defers the *automatic* fire (not a manual "Update now" click) for apps
 * that track an in-progress save, so the reload doesn't land mid-write.
 * Apps with no such state just don't pass it.
 *
 * Pure presentational component driven entirely by the `update` prop
 * (the object returned by the `useUpdate` hook) — pair the two together.
 * Looks: .cbup-* in brand.css (needs motion.css for its pop in and out).
 * Colours go through the --cb-update-* CSS var contract (see brand.css)
 * so it matches each app's own accent color, including runtime-customizable
 * themes, without needing per-app props for colors.
 */
export default function UpdatePrompt({ ready, update, isBusy = false }) {
  const { latest, promptVisible, updateServiceWorker, dismissLatest } = update
  const visible = promptVisible && ready
  const { mounted, closing } = useExit(visible)

  const [remaining, setRemaining] = useState(COUNTDOWN_SECONDS)
  const [firing, setFiring] = useState(false)
  const isBusyRef = useRef(isBusy)
  const firedRef = useRef(false)

  useEffect(() => {
    isBusyRef.current = isBusy
  }, [isBusy])

  useEffect(() => {
    if (!visible) return
    setRemaining(COUNTDOWN_SECONDS)
    setFiring(false)
    firedRef.current = false

    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          // Expired: fire now, or keep polling every second until the app
          // says it's no longer busy.
          if (!isBusyRef.current && !firedRef.current) {
            firedRef.current = true
            setFiring(true)
            updateServiceWorker(true)
          }
          return 0
        }
        return r - 1
      })
    }, 1000)

    return () => clearInterval(id)
  }, [visible, updateServiceWorker])

  if (!mounted) return null

  const onUpdateNow = () => {
    firedRef.current = true
    setFiring(true)
    updateServiceWorker(true)
  }

  const pct = (remaining / COUNTDOWN_SECONDS) * 100

  return (
    <ChamferFrame className={'cbup' + (closing ? ' is-closing' : '')} role="status" aria-live="polite">
      <div className="cbup-head">
        <h2 className="cbup-title">Update available</h2>
        {!firing && <span className="cbup-count" aria-hidden="true">{remaining}s</span>}
      </div>

      <p className="cbup-text">
        {latest
          ? <>Build <b>{latest.version}</b> is ready. Your work stays untouched — updates apply on next reload.</>
          : 'A new build is ready. Your work stays untouched — updates apply on next reload.'}
      </p>

      {!firing && <div className="cbup-bar"><i style={{ width: `${pct}%` }} /></div>}

      {firing ? (
        <div className="cbup-busy"><i />Updating…</div>
      ) : (
        <div className="cbup-btns">
          <button type="button" className="cb-btn" onClick={dismissLatest}>Later</button>
          <button type="button" className="cb-btn cb-btn--primary" onClick={onUpdateNow}>Update now</button>
        </div>
      )}
    </ChamferFrame>
  )
}
