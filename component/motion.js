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

// In-page motion (DESIGN.md 7.1): what's inside an opening or closing block slides, rises or cascades.
// An app opts in with <html data-inner="slide|rise|cascade">; without it nothing here moves.
const AWAY = { slide: '-60px 0', rise: '0 36px', cascade: '0 14px' }

// The block itself is left alone (its height or width is the app's job): its children move, or, in
// Cascade, its [data-step] parts one after another. `on` false only clears what an earlier close left;
// `times` stretches it where the app deliberately takes longer.
export function playInner(box, open, on = true, times = 1) {
  const style = document.documentElement.dataset.inner
  if (!box || !AWAY[style]) return
  const cascade = style === 'cascade'
  const marked = cascade ? box.querySelectorAll('[data-step]') : []
  const parts = marked.length ? [...marked] : [...box.children]
  parts.forEach(p => p.getAnimations({ subtree: true }).forEach(a => a.cancel()))
  const ms = on ? motionMs() * times : 0
  if (!ms) return
  const away = { opacity: 0, translate: AWAY[style] }
  const last = parts.length - 1
  parts.forEach((part, i) => part.animate(open ? [away, {}] : [{}, away], {
    // a cascade close runs bottom-up and fits inside one speed step
    duration: cascade && !open ? ms / 2 : ms,
    delay: !cascade ? 0 : open ? 60 + Math.min(i, 23) * 60 : (last - i) * ms / 2 / (last || 1),
    easing: open ? 'cubic-bezier(.22, 1, .36, 1)' : 'cubic-bezier(.4, 0, .2, 1)',
    fill: open ? 'backwards' : 'forwards',
  }))
}

// Ref callbacks for a block that mounts when it appears: <div ref={showInner}>, and while it
// leaves <div ref={closing ? hideInner : showInner}>.
export const showInner = el => playInner(el, true)
export const hideInner = el => playInner(el, false)
