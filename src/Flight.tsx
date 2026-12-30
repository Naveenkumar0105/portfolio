import { useEffect, useRef } from 'react'

/** Invisible waypoint for the Snitch's flight line, in percentages of the nearest positioned parent. x/y place it on wide screens, m on phones; leave either out to skip it there. */
export function Way({ x, y, m }: { x?: number; y?: number; m?: [number, number] }) {
  const layout = x === undefined ? 'way way-phone' : m ? 'way' : 'way way-wide'
  return <i data-way aria-hidden="true" className={layout} style={{ '--x': `${x}%`, '--y': `${y}%`, '--mx': `${m?.[0]}%`, '--my': `${m?.[1]}%` } as React.CSSProperties} />
}

type Point = { x: number; y: number }
const STEP = 12

// Catmull-Rom through every waypoint, written as cubic Béziers.
function curve(points: Point[]) {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]
  return points.slice(1).reduce((d, end, i) => {
    const before = at(i - 1), start = at(i), after = at(i + 2)
    return `${d}C${start.x + (end.x - before.x) / 6} ${start.y + (end.y - before.y) / 6} ${end.x - (after.x - start.x) / 6} ${end.y - (after.y - start.y) / 6} ${end.x} ${end.y}`
  }, `M${points[0].x} ${points[0].y}`)
}

export default function Flight({ hidden, onCatch, snitchRef }: { hidden: boolean; onCatch: () => void; snitchRef: React.RefObject<HTMLButtonElement | null> }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    const svg = svgRef.current, path = pathRef.current, page = svg?.parentElement
    if (!svg || !path || !page) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let total = 0, current = 0, frame = 0, last = 0
    let reach: number[] = [] // furthest-down y reached at each STEP along the line, so loops still resolve to one scroll position

    const draw = () => {
      const tip = path.getPointAtLength(current)
      path.style.strokeDasharray = `${total}`
      path.style.strokeDashoffset = reduced.matches ? '0' : `${total - current}`
      if (snitchRef.current) snitchRef.current.style.transform = `translate(${tip.x}px,${tip.y}px) translate(-50%,-50%)`
    }
    const target = () => {
      const scroll = reduced.matches ? 0 : scrollY
      if (!reduced.matches && scroll > 0 && scroll + innerHeight >= document.documentElement.scrollHeight - 4) return total
      const line = scroll + innerHeight * .62 - page.offsetTop
      const next = reach.findIndex(y => y > line)
      return next < 0 ? total : next * STEP
    }
    const tick = (time: number) => {
      const ease = 1 - Math.exp(-(last ? time - last : 16) / 260) // time-based, so the pace is the same at any frame rate
      frame = 0
      last = time
      const gap = target() - current
      current = reduced.matches || Math.abs(gap) < 1 ? target() : current + gap * ease
      draw()
      if (Math.abs(target() - current) >= 1) frame = requestAnimationFrame(tick)
      else last = 0
    }
    const wake = () => { if (total && !frame) frame = requestAnimationFrame(tick) }
    const measure = () => {
      const box = page.getBoundingClientRect()
      const points = [...page.querySelectorAll<HTMLElement>('[data-way]')].filter(way => way.offsetParent).map(way => { const r = way.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top } })
      if (points.length < 2) return
      svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
      path.setAttribute('d', curve(points))
      total = path.getTotalLength()
      reach = []
      for (let length = 0, low = -Infinity; length <= total; length += STEP) reach.push(low = Math.max(low, path.getPointAtLength(length).y))
      current = Math.min(current, total)
      wake()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(page)
    addEventListener('scroll', wake, { passive: true })
    return () => { observer.disconnect(); removeEventListener('scroll', wake); cancelAnimationFrame(frame) }
  }, [snitchRef])

  return <>
    <svg ref={svgRef} className="flight" aria-hidden="true"><path ref={pathRef} /></svg>
    <button ref={snitchRef} type="button" className="hero-snitch" style={{ visibility: hidden ? 'hidden' : 'visible' }} onClick={onCatch} aria-label="Catch the Golden Snitch"><span className="wing left-wing" /><span className="snitch-core" /><span className="wing right-wing" /></button>
  </>
}
