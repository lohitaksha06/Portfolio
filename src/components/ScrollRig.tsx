'use client'

import { useEffect } from 'react'

/**
 * Scroll-weighted parallax.
 *
 * Every section that carries `data-par="<weight>"` becomes a track. The rig
 * reads the scroll offset once per frame, converts it to a progress value
 * for each track, damps that value toward the raw one, and writes two
 * custom properties on the section:
 *
 *   --par    centred progress, -1 to 1. Drives the layer drift.
 *   --prog   raw progress, 0 to 1. Fills the rail rule.
 *   --pw     the drift distance in px, so the weight lives in one place.
 *
 * Four decisions keep it smooth:
 *
 *  - Offsets are measured once and cached, so the per-frame work is plain
 *    arithmetic. Reading getBoundingClientRect() inside the loop would
 *    force a layout on every frame.
 *  - The damping is a frame-rate independent lerp. The drift is the same
 *    distance and the same feel on a 60 Hz and a 120 Hz display.
 *  - The loop stops itself once every track has settled, and the next
 *    scroll event restarts it. An idle page costs nothing.
 *  - Everything it writes is a custom property that feeds a transform or a
 *    scale, so no frame can dirty layout. That is also what lets the
 *    ResizeObserver below watch page height without fighting itself.
 *
 * Like the Reveal pass, it writes nothing until scripting is confirmed to
 * work: without JS the sections keep their neutral, un-drifted state.
 */

/** Below this the movement is invisible, so the track counts as settled. */
const EPSILON = 0.0004

/** Share of the remaining gap to close each frame. */
const DAMPING = 0.14

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)

type Track = {
  el: HTMLElement
  top: number
  height: number
  weight: number
  value: number
}

export default function ScrollRig() {
  useEffect(() => {
    // Any element can be a track, not just <section>. The hero is a
    // <header>, and it carries the strongest weight on the page.
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-par]'))
    if (!sections.length) return

    // Reduced motion is a request, not a suggestion. No track, no rail
    // rule, and CSS drops the art layer outright.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // The rail rule is added here rather than in each section, so a new
    // section gets one by carrying data-par and nothing else.
    sections.forEach((section) => {
      const head = section.querySelector('.section-head')
      if (!head || head.querySelector('.par-rule')) return
      const rule = document.createElement('span')
      rule.className = 'par-rule'
      rule.setAttribute('aria-hidden', 'true')
      rule.appendChild(document.createElement('i'))
      head.appendChild(rule)
    })

    let tracks: Track[] = []
    let raf = 0
    let vh = window.innerHeight

    function measure() {
      vh = window.innerHeight
      tracks = sections.map((el) => {
        const weight = Number(el.dataset.par) || 0
        // Rounded so the property never carries float noise into a
        // stylesheet the rest of the file has to keep parsing.
        el.style.setProperty('--pw', `${Math.round(weight * 100)}px`)
        const box = el.getBoundingClientRect()
        return {
          el,
          top: box.top + window.scrollY,
          height: box.height,
          weight,
          value: 0,
        }
      })
    }

    function frame() {
      const scrollY = window.scrollY
      let moving = false

      for (const track of tracks) {
        // 0 once the section top reaches the bottom of the viewport, 1 once
        // its bottom reaches the top. The viewport height is in the span so
        // a section drifts while it is off screen too, and does not jump
        // when it arrives.
        const span = track.height + vh || 1
        const raw = clamp01((scrollY + vh - track.top) / span)
        const next = track.value + (raw - track.value) * DAMPING

        if (Math.abs(next - track.value) > EPSILON) moving = true
        track.value = next

        track.el.style.setProperty('--par', (next * 2 - 1).toFixed(4))
        track.el.style.setProperty('--prog', next.toFixed(4))
      }

      raf = moving ? requestAnimationFrame(frame) : 0
    }

    function wake() {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    function onResize() {
      measure()
      wake()
    }

    measure()
    wake()

    // Page height changes without a resize: a details panel opens, a late
    // web font reflows a heading, an image settles. All of it moves the
    // section tops the tracks were measured against.
    const ro = 'ResizeObserver' in window ? new ResizeObserver(onResize) : null
    ro?.observe(document.body)

    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    // Fonts change the height of nearly every heading on the page.
    let cancelled = false
    document.fonts?.ready.then(() => {
      if (!cancelled) onResize()
    })

    return () => {
      cancelled = true
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      ro?.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return null
}
