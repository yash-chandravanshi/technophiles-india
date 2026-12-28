import { useEffect, useRef, useState } from 'react'
import { SymbolParts } from './brand'

/*
 * Stigmergy, the hero background from the brand identity: dashed pheromone trails that run
 * flat and turn at 45°, with small ants walking them. The ants are scroll-driven: scrolling
 * down walks them forward along their trail, scrolling up walks them back.
 *
 * - Trails are generated for the hero's real size (seeded, so the pattern is stable), and the
 *   SVG is drawn 1:1 in pixels, so ants and dashes keep the same size on every screen.
 * - Positions ease towards the scroll position, so motion stays smooth on wheel and touch.
 * - Work happens only while the hero is on screen and only while something is moving.
 * - prefers-reduced-motion: trails and ants are drawn, but the ants stand still.
 * - Purely decorative: aria-hidden, no pointer events, rendered after hydration.
 */

const DASH = '7 8'
const ANT_SCALE = 0.19 // 120-unit symbol → about 22 px from abdomen to antenna tips
const WALK = 0.75 // px walked along the trail per px scrolled
const EASE = 0.14
const TURN = 10 // px around a corner over which an ant turns

function rng(seed) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** Octilinear polylines: long flat runs joined by 45° climbs or drops, edge to edge. */
function makeTrails(w, h) {
  const rand = rng(Math.round(w / 160) * 7919 + 17)
  const gap = w < 640 ? 118 : 138
  const trails = []
  for (let y0 = 70 + rand() * 40; y0 < h + 20; y0 += gap * (0.8 + rand() * 0.5)) {
    let x = -60
    let y = y0
    const pts = [[x, y]]
    while (x < w + 60) {
      x += 90 + rand() * (w < 640 ? 180 : 360)
      pts.push([x, y])
      if (x >= w + 60) break
      let d = 40 + rand() * 100
      let dir = rand() < 0.5 ? -1 : 1
      if (y + dir * d < 30 || y + dir * d > h - 10) dir = -dir
      d = Math.min(d, dir < 0 ? y - 30 : h - 10 - y)
      if (d < 24) continue
      x += d
      y += dir * d
      pts.push([x, y])
    }
    trails.push(build(pts))
  }
  return trails
}

function build(pts) {
  const segs = []
  let total = 0
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const len = Math.hypot(x1 - x0, y1 - y0)
    if (!len) continue
    segs.push({ x0, y0, dx: (x1 - x0) / len, dy: (y1 - y0) / len, len, at: total, a: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI })
    total += len
  }
  return { d: 'M' + pts.map((p) => p.map((n) => Math.round(n)).join(' ')).join('L'), segs, total }
}

const lerpAngle = (a, b, t) => {
  let diff = ((b - a + 540) % 360) - 180
  return a + diff * t
}

/** Point and heading at distance s along a trail; turns are eased over TURN px. */
function pointAt(trail, s) {
  const { segs, total } = trail
  s = ((s % total) + total) % total
  let i = segs.length - 1
  while (i > 0 && segs[i].at > s) i--
  const g = segs[i]
  const local = s - g.at
  let a = g.a
  if (local < TURN && i > 0) a = lerpAngle(segs[i - 1].a, g.a, 0.5 + (0.5 * local) / TURN)
  else if (g.len - local < TURN && i < segs.length - 1) a = lerpAngle(g.a, segs[i + 1].a, 0.5 * (1 - (g.len - local) / TURN))
  return { x: g.x0 + g.dx * local, y: g.y0 + g.dy * local, a }
}

/** Ants for a set of trails: a lead ant, and on some trails a fainter one following it. */
function makeAnts(trails, w) {
  const rand = rng(Math.round(w / 160) * 104729 + 3)
  const ants = []
  trails.forEach((t, ti) => {
    const n = Math.max(1, Math.round(t.total / 560))
    for (let k = 0; k < n; k++) {
      const s0 = (t.total * (k + rand() * 0.8)) / n
      const dir = (ti + k) % 3 === 2 ? -1 : 1 // most walk forward, a few walk back towards them
      const pace = 0.8 + rand() * 0.45
      ants.push({ t: ti, s0, dir, pace, ghost: false })
      if (rand() < 0.45) ants.push({ t: ti, s0: s0 - dir * (34 + rand() * 20), dir, pace, ghost: true })
    }
  })
  return ants
}

function antTransform(trails, ant, walked) {
  const t = trails[ant.t]
  const { x, y, a } = pointAt(t, ant.s0 + ant.dir * ant.pace * walked)
  const heading = ant.dir < 0 ? a + 180 : a
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${heading.toFixed(1)})`
}

export function AntTrails({ className }) {
  const box = useRef(null)
  const antRefs = useRef([])
  const [field, setField] = useState(null)

  // Size the field to the hero, regenerate when its size class changes.
  useEffect(() => {
    const el = box.current
    if (!el) return
    let last = ''
    const measure = () => {
      const w = Math.round(el.clientWidth)
      const h = Math.round(el.clientHeight)
      const key = `${Math.round(w / 40)}x${Math.round(h / 40)}`
      if (!w || !h || key === last) return
      last = key
      const trails = makeTrails(w, h)
      setField({ w, h, trails, ants: makeAnts(trails, w) })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Walk the ants with the scroll position.
  useEffect(() => {
    if (!field) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let current = window.scrollY
    let target = current
    let frame = null
    let visible = true

    const paint = () => {
      field.ants.forEach((ant, i) => {
        const node = antRefs.current[i]
        if (node) node.setAttribute('transform', antTransform(field.trails, ant, current))
      })
    }
    const tick = () => {
      frame = null
      current += (target - current) * EASE
      if (Math.abs(target - current) < 0.4) current = target
      paint()
      if (current !== target && visible) frame = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      if (reduce.matches) return
      target = window.scrollY
      if (!frame && visible) frame = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) onScroll()
    })
    io.observe(box.current)

    if (reduce.matches) current = target = 0
    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [field])

  return (
    <div ref={box} aria-hidden="true" className={className}>
      {field && (
        <svg width={field.w} height={field.h} className="ant-field block" focusable="false">
          <defs>
            {/* The brand symbol turned to walk along +x: head and antennae lead. */}
            <g id="trail-ant" transform={`scale(${ANT_SCALE}) rotate(90) translate(-60 -60)`}>
              <SymbolParts />
            </g>
          </defs>
          <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray={DASH} className="ant-trail">
            {field.trails.map((t, i) => (
              <path key={i} d={t.d} />
            ))}
          </g>
          <g fill="currentColor">
            {field.ants.map((ant, i) => (
              <use
                key={i}
                href="#trail-ant"
                ref={(n) => (antRefs.current[i] = n)}
                transform={antTransform(field.trails, ant, 0)}
                className={ant.ghost ? 'ant-ghost' : undefined}
              />
            ))}
          </g>
        </svg>
      )}
    </div>
  )
}
