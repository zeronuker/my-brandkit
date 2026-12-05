import { useEffect, useState } from 'react'

// JS side of static/css/motion.css, so timers always match the CSS.

// True when the app's Animations setting is off (<html data-reduce-motion="true">)
// or the device asks for reduced motion.
export function motionOff() {
  return document.documentElement.dataset.reduceMotion === 'true'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// The live speed in ms: --cb-dur on <html>, or 0 when animations are off.
export function motionMs() {
  if (motionOff()) return 0
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cb-dur'))
  return Number.isNaN(v) ? 260 : v
}

// Keeps something mounted while its 1x exit animation plays.
//   const { mounted, closing } = useExit(open)
//   if (!mounted) return null
//   <div className={'thing' + (closing ? ' is-closing' : '')} />
export function useExit(open) {
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)
  const closing = mounted && !open
  useEffect(() => {
    if (!closing) return undefined
    const t = setTimeout(() => setMounted(false), motionMs())
    return () => clearTimeout(t)
  }, [closing])
  return { mounted, closing }
}
