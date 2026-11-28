import { useEffect, useRef, useState } from 'react'
import './orbit-field.css'

/**
 * The hero is a small, real thing rather than an illustration: five people on
 * three rings you can spin with inertia, follow with the pointer, open, and
 * record a favour against. Positions are computed in one animation frame and
 * written straight to the DOM, so the React tree never re-renders while it
 * moves.
 */

type Ring = { rx: number; ry: number; phi: number; speed: number }

type Person = {
  id: string
  name: string
  initials: string
  role: string
  group: string
  ring: number
  angle: number
  open: number
  given: number
  received: number
}

const RINGS: Ring[] = [
  { rx: 284, ry: 132, phi: -18, speed: 1 },
  { rx: 226, ry: 198, phi: 28, speed: -0.72 },
  { rx: 172, ry: 92, phi: -52, speed: 1.34 },
]

const PEOPLE: Person[] = [
  {
    id: 'aditi',
    name: 'Aditi Sharma',
    initials: 'AS',
    role: 'Designer · Pune',
    group: 'College',
    ring: 0,
    angle: -0.62,
    open: 2,
    given: 3,
    received: 5,
  },
  {
    id: 'meera',
    name: 'Meera Iyer',
    initials: 'MI',
    role: 'Ex-manager · Hyderabad',
    group: 'First job',
    ring: 0,
    angle: 2.05,
    open: 1,
    given: 4,
    received: 6,
  },
  {
    id: 'rohan',
    name: 'Rohan Mehta',
    initials: 'RM',
    role: 'Founder · Bengaluru',
    group: 'Mentor',
    ring: 1,
    angle: 2.42,
    open: 0,
    given: 1,
    received: 2,
  },
  {
    id: 'kabir',
    name: 'Kabir Shah',
    initials: 'KS',
    role: 'Cousin · Mumbai',
    group: 'Family',
    ring: 1,
    angle: -2.26,
    open: 0,
    given: 2,
    received: 2,
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    initials: 'PN',
    role: 'Professor · Kochi',
    group: 'Neighbour',
    ring: 2,
    angle: 0.94,
    open: 1,
    given: 2,
    received: 1,
  },
]

const RAD = Math.PI / 180

/** A person's offset from the centre, in the 600×600 space of the artwork. */
function place(person: Person, spin: number) {
  const ring = RINGS[person.ring]
  const angle = person.angle + spin * ring.speed
  const x = ring.rx * Math.cos(angle)
  const y = ring.ry * Math.sin(angle)
  const cos = Math.cos(ring.phi * RAD)
  const sin = Math.sin(ring.phi * RAD)
  return { x: x * cos - y * sin, y: x * sin + y * cos }
}

const depthOf = (ring: number) => (ring === 0 ? 1 : ring === 1 ? 0.72 : 0.48)

export function OrbitField() {
  const field = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const link = useRef<SVGPathElement>(null)
  const token = useRef<SVGCircleElement>(null)
  const nodes = useRef<Record<string, HTMLButtonElement | null>>({})
  const ringEls = useRef<(SVGGElement | null)[]>([])

  const [selected, setSelected] = useState<string | null>(null)
  const [counts, setCounts] = useState(() =>
    Object.fromEntries(
      PEOPLE.map((person) => [
        person.id,
        { given: person.given, received: person.received },
      ]),
    ),
  )
  const [flash, setFlash] = useState('')

  const selectedRef = useRef(selected)
  selectedRef.current = selected
  const hovered = useRef<string | null>(null)
  const flight = useRef<{ start: number; from: { x: number; y: number } } | null>(
    null,
  )

  useEffect(() => {
    const fieldEl = field.current
    const stageEl = stage.current
    if (!fieldEl || !stageEl) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const state = {
      spin: 0.2,
      velocity: 0,
      timeScale: 1,
      pointerX: 0,
      pointerY: 0,
      targetX: 0,
      targetY: 0,
      dragging: false,
      lastAngle: 0,
      size: stageEl.clientWidth,
    }

    const centre = () => {
      const rect = stageEl.getBoundingClientRect()
      return { rect, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }

    const track = (event: PointerEvent, dragging: boolean) => {
      const { rect, x, y } = centre()
      const dx = (event.clientX - x) / (rect.width / 2)
      const dy = (event.clientY - y) / (rect.height / 2)
      state.targetX = Math.max(-1, Math.min(1, dx))
      state.targetY = Math.max(-1, Math.min(1, dy))
      if (!dragging) return

      const angle = Math.atan2(event.clientY - y, event.clientX - x)
      let delta = angle - state.lastAngle
      if (delta > Math.PI) delta -= Math.PI * 2
      if (delta < -Math.PI) delta += Math.PI * 2
      state.lastAngle = angle
      state.spin += delta
      state.velocity = Math.max(-0.09, Math.min(0.09, delta * 0.55))
    }

    const onDown = (event: PointerEvent) => {
      if ((event.target as HTMLElement).closest('.of-node, .of-card, .of-you'))
        return
      state.dragging = true
      state.velocity = 0
      const { x, y } = centre()
      state.lastAngle = Math.atan2(event.clientY - y, event.clientX - x)
      stageEl.setPointerCapture(event.pointerId)
      stageEl.classList.add('is-dragging')
    }

    const onMove = (event: PointerEvent) => track(event, state.dragging)

    const onUp = () => {
      state.dragging = false
      stageEl.classList.remove('is-dragging')
    }

    const onLeave = () => {
      if (!state.dragging) {
        state.targetX = 0
        state.targetY = 0
      }
    }

    stageEl.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    stageEl.addEventListener('pointerleave', onLeave)

    let frame = 0
    let visible = true

    const draw = (now: number) => {
      frame = 0
      if (state.size !== stageEl.clientWidth) state.size = stageEl.clientWidth
      const size = state.size || 1

      // Hovering a person slows the whole field so the name stays readable.
      const pace = hovered.current || selectedRef.current ? 0.16 : 1
      state.timeScale += (pace - state.timeScale) * 0.06
      if (!reduced) {
        state.spin += (0.0012 + state.velocity) * state.timeScale
        state.velocity *= 0.94
      } else {
        state.velocity = 0
      }
      state.pointerX += (state.targetX - state.pointerX) * 0.07
      state.pointerY += (state.targetY - state.pointerY) * 0.07

      RINGS.forEach((ring, index) => {
        const angle = ring.phi + state.spin * ring.speed * (180 / Math.PI)
        ringEls.current[index]?.setAttribute('transform', `rotate(${angle} 300 300)`)
      })

      for (const person of PEOPLE) {
        const el = nodes.current[person.id]
        if (!el) continue
        const { x, y } = place(person, state.spin)
        const depth = depthOf(person.ring)
        const near = 1 + (y / 600) * 0.16
        const px = (x / 600) * size - state.pointerX * 20 * depth
        const py = (y / 600) * size - state.pointerY * 20 * depth
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(
          1,
        )}px, 0) translate(-50%, -50%) scale(${(depth * near).toFixed(3)})`
        el.style.opacity = String(0.62 + depth * 0.38)
      }

      const focusId = hovered.current ?? selectedRef.current
      const chosen = focusId
        ? PEOPLE.find((person) => person.id === focusId)
        : null

      if (link.current) {
        if (!chosen) {
          link.current.style.opacity = '0'
        } else {
          const { x, y } = place(chosen, state.spin)
          const nx = 300 + x
          const ny = 300 + y
          link.current.setAttribute(
            'd',
            `M ${nx.toFixed(1)} ${ny.toFixed(1)} Q ${(nx * 0.55).toFixed(
              1,
            )} ${(ny * 0.55).toFixed(1)} 300 300`,
          )
          link.current.style.opacity = '1'
        }
      }

      if (token.current) {
        const shot = flight.current
        if (!shot) {
          token.current.style.opacity = '0'
        } else {
          const t = Math.min(1, (now - shot.start) / 640)
          const ease = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
          const cx = 300 + shot.from.x
          const cy = 300 + shot.from.y
          const mid = { x: cx * 0.55, y: cy * 0.55 }
          const bx = (1 - ease) ** 2 * cx + 2 * (1 - ease) * ease * mid.x + ease ** 2 * 300
          const by = (1 - ease) ** 2 * cy + 2 * (1 - ease) * ease * mid.y + ease ** 2 * 300
          token.current.setAttribute('cx', bx.toFixed(1))
          token.current.setAttribute('cy', by.toFixed(1))
          token.current.style.opacity = String(1 - ease * 0.35)
          if (t >= 1) flight.current = null
        }
      }
    }

    const tick = (now: number) => {
      if (!visible) return
      frame = window.requestAnimationFrame(tick)
      draw(now)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !frame) frame = window.requestAnimationFrame(tick)
      },
      { threshold: 0.05 },
    )
    observer.observe(fieldEl)
    frame = window.requestAnimationFrame(tick)

    return () => {
      observer.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
      stageEl.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      stageEl.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  const record = (person: Person, direction: 'given' | 'received') => {
    setCounts((current) => ({
      ...current,
      [person.id]: {
        ...current[person.id],
        [direction]: current[person.id][direction] + 1,
      },
    }))
    const offset = place(person, 0)
    flight.current = { start: performance.now(), from: offset }
    setFlash(
      direction === 'received'
        ? `${person.name.split(' ')[0]} helped you. Noted.`
        : `You helped ${person.name.split(' ')[0]}. Noted.`,
    )
    window.setTimeout(() => setFlash(''), 2600)

    const node = nodes.current[person.id]
    if (node) {
      node.classList.remove('is-hit')
      void node.offsetWidth
      node.classList.add('is-hit')
      window.setTimeout(() => node.classList.remove('is-hit'), 760)
    }
  }

  const chosen = selected ? PEOPLE.find((person) => person.id === selected) : null

  return (
    <div className="of" ref={field}>
      <div className="of-stage" ref={stage}>
        <svg className="of-svg" viewBox="0 0 600 600" ref={svg} aria-hidden="true">
          {RINGS.map((ring, index) => (
            <g
              key={index}
              ref={(element) => {
                ringEls.current[index] = element
              }}
            >
              <ellipse cx="300" cy="300" rx={ring.rx} ry={ring.ry} />
            </g>
          ))}
          <path className="of-link" ref={link} d="M 300 300 L 300 300" />
          <circle className="of-token" ref={token} cx="300" cy="300" r="3.4" />
          <circle className="of-you-ring" cx="300" cy="300" r="54" />
        </svg>

        {PEOPLE.map((person) => (
          <button
            key={person.id}
            type="button"
            className={`of-node${selected === person.id ? ' is-active' : ''}`}
            ref={(element) => {
              nodes.current[person.id] = element
            }}
            onClick={() => setSelected(selected === person.id ? null : person.id)}
            onPointerEnter={() => {
              hovered.current = person.id
            }}
            onPointerLeave={() => {
              hovered.current = null
            }}
            onFocus={() => {
              hovered.current = person.id
            }}
            onBlur={() => {
              hovered.current = null
            }}
            aria-pressed={selected === person.id}
            aria-label={`${person.name}, ${person.role}`}
          >
            <span className="of-node-avatar">{person.initials}</span>
            <span className="of-node-name">{person.name.split(' ')[0]}</span>
          </button>
        ))}

        <div className={`of-centre${chosen ? ' is-open' : ''}`}>
          {chosen ? (
            <div className="of-card">
              <button
                type="button"
                className="of-close"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                ×
              </button>
              <div className="of-card-top">
                <span className="of-avatar">{chosen.initials}</span>
                <span className="of-card-id">
                  <strong>{chosen.name}</strong>
                  <small>{chosen.role}</small>
                </span>
              </div>
              <p className="of-card-meta">
                <span className="of-tag">{chosen.group}</span>
                <span>
                  {chosen.open} open · {counts[chosen.id].given} given ·{' '}
                  {counts[chosen.id].received} received
                </span>
              </p>
              <div className="of-card-actions">
                <button type="button" onClick={() => record(chosen, 'received')}>
                  They helped me
                </button>
                <button type="button" onClick={() => record(chosen, 'given')}>
                  I helped them
                </button>
              </div>
              <p className={`of-flash${flash ? ' is-on' : ''}`} aria-live="polite">
                {flash || 'Recorded favours are dated today.'}
              </p>
            </div>
          ) : (
            <div className="of-you">
              <span className="of-you-dot" />
              <strong>You</strong>
              <small>5 people · 4 open</small>
            </div>
          )}
        </div>
      </div>
      <p className="of-hint">
        <span>Drag to spin</span>
        <span className="of-hint-sep">·</span>
        <span>click a person</span>
      </p>
    </div>
  )
}
