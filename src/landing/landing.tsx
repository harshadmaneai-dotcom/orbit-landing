import { useEffect, useRef } from 'react'
import { OrbitMark } from '../icons'
import { OrbitField } from './orbit-field'
import './landing.css'

/**
 * The public page. It is scroll-driven rather than scroll-decorated: one rAF
 * loop writes a progress value (--p) onto a handful of elements and the CSS
 * does the rest, so the motion costs no re-renders and degrades to a static
 * page when the reader asks for reduced motion.
 *
 * It is also built on its own (see landing.html) for the public marketing site,
 * so it links with plain anchors instead of the router and reads the app's
 * address from VITE_APP_URL.
 */

const APP_URL = import.meta.env.VITE_APP_URL ?? '/app'

const ROOMS = [
  {
    n: '01',
    name: 'Home',
    line: 'What is waiting on you today, and nothing else.',
    note: 'Open favours, imminent reminders, one suggestion at most.',
  },
  {
    n: '02',
    name: 'People',
    line: 'Everyone you know, with the context a phone never stores.',
    note: 'How you met, what they do, where they are, what you owe.',
  },
  {
    n: '03',
    name: 'Groups',
    line: 'The clusters you actually move in.',
    note: 'College, first job, family, the neighbour upstairs.',
  },
  {
    n: '04',
    name: 'Favors',
    line: 'Both directions, with a date and a status.',
    note: 'Received, given, partly returned, settled, or never owed back.',
  },
  {
    n: '05',
    name: 'Insights',
    line: 'Patterns, counted from your own rows.',
    note: 'No predictions. Nothing appears until there is enough to say.',
  },
]

const PATTERNS = [
  'Favors you received are still open, the oldest from 21 days ago.',
  'Most of your network is College: 14 of 29 people.',
  'Only one person is recorded as a designer. A second connection there would show you more.',
]

function useMotion(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const page = root.current
    if (!page) return

    const reveals = [...page.querySelectorAll<HTMLElement>('[data-reveal]')]
    const movers = [...page.querySelectorAll<HTMLElement>('[data-motion]')]
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

    if (reduced.matches) {
      for (const el of reveals) el.classList.add('is-in')
      for (const el of movers) el.style.setProperty('--p', '0')
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
    for (const el of reveals) observer.observe(el)

    // The horizontal section only moves by the overflow it actually has, so the
    // same markup works at 360px and at 1600px.
    const measure = () => {
      for (const el of movers) {
        if (el.dataset.motion !== 'horizontal') continue
        const track = el.querySelector<HTMLElement>('[data-track]')
        if (!track) continue
        el.style.setProperty(
          '--shift',
          `${Math.max(0, track.scrollWidth - el.clientWidth)}px`,
        )
      }
    }

    const nav = page.querySelector<HTMLElement>('.lp-nav')

    let frame = 0
    const write = () => {
      frame = 0
      const viewport = window.innerHeight
      for (const el of movers) {
        const rect = el.getBoundingClientRect()
        if (rect.bottom < -viewport || rect.top > viewport * 2) continue
        const progress =
          el.dataset.motion === 'horizontal'
            ? -rect.top / Math.max(1, rect.height - viewport)
            : (viewport - rect.top) / Math.max(1, viewport * 0.95)
        const clamped = Math.min(1, Math.max(0, progress))
        el.style.setProperty('--p', clamped.toFixed(4))
      }
    }
    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(write)
    }
    const onScroll = () => {
      if (nav) nav.classList.toggle('is-stuck', window.scrollY > 24)
      request()
    }

    const onResize = () => {
      measure()
      request()
    }

    if (!reduced.matches) measure()
    write()
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [root])
}

function Mark({ className = 'size-5' }: { className?: string }) {
  return <OrbitMark className={className} />
}

function Hero() {
  return (
    <section className="lp-hero">
      <div className="lp-hero-glow" aria-hidden="true" />
      <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow">
            <span className="lp-dot" aria-hidden="true" />
            A private network manager
          </p>
          <h1 className="lp-display" data-reveal style={{ '--d': '0ms' } as never}>
            The people in your orbit deserve better than a{' '}
            <em>contact list</em>.
          </h1>
          <p className="lp-lede" data-reveal style={{ '--d': '120ms' } as never}>
            Orbit keeps the four things worth remembering about a person: who
            they are, how you know them, what passed between you, and what is
            still open.
          </p>
          <div className="lp-actions" data-reveal style={{ '--d': '200ms' } as never}>
            <a href={APP_URL} className="lp-btn lp-btn-primary">
              Open Orbit
              <span className="lp-arrow" aria-hidden="true">
                →
              </span>
            </a>
            <a href="#method" className="lp-btn lp-btn-quiet">
              See how it works
            </a>
          </div>
          <p className="lp-fine" data-reveal style={{ '--d': '260ms' } as never}>
            Email and password. One account, one orbit. No feeds, no scores, no
            sharing.
          </p>
        </div>

        <div className="lp-system">
          <OrbitField />
        </div>
      </div>
      <div className="lp-hero-foot lp-wrap">
        <span>Receives a favour → returns one</span>
        <span className="lp-rule" aria-hidden="true" />
        <span>Nothing leaves your account</span>
      </div>
    </section>
  )
}

function Scatter() {
  const columns = [
    {
      title: 'Contacts',
      body: 'A number, an email, a photo from 2014. Nothing about how you met.',
    },
    {
      title: 'Notes',
      body: 'Everything you meant to remember, in a note you never open again.',
    },
    {
      title: 'Chats',
      body: 'The favour is in there somewhere, four hundred messages back.',
    },
  ]
  return (
    <section className="lp-section" id="why">
      <div className="lp-wrap">
        <p className="lp-kicker" data-reveal>
          The problem
        </p>
        <h2 className="lp-h2" data-reveal>
          You have a network. <br />
          You just don&rsquo;t have a <em>record</em> of it.
        </h2>
        <div className="lp-scatter">
          {columns.map((column, index) => (
            <article
              key={column.title}
              className="lp-scatter-card"
              data-reveal
              style={{ '--d': `${index * 90}ms` } as never}
            >
              <h3>{column.title}</h3>
              <p>{column.body}</p>
            </article>
          ))}
        </div>
        <p className="lp-turn" data-reveal>
          Orbit is the one place that holds the whole shape — who you know, what
          passed between you, and what is still owed.
        </p>
      </div>
    </section>
  )
}

function Method() {
  return (
    <section className="lp-section lp-method" id="method">
      <div className="lp-wrap">
        <p className="lp-kicker" data-reveal>
          The method
        </p>
        <h2 className="lp-h2" data-reveal>
          Two actions. <br />
          Everything else stays <em>quiet</em>.
        </h2>
      </div>
      <div className="lp-stack lp-wrap">
        <article className="lp-step" data-reveal>
          <div className="lp-step-head">
            <span className="lp-step-n">01</span>
            <h3>Add a person</h3>
          </div>
          <p>
            A name is enough. Orbit records the date for you. Occupation,
            location, groups and notes are optional, and can arrive months
            later when you know them better.
          </p>
          <ul className="lp-tags">
            <li>Name</li>
            <li>How you know them</li>
            <li>Groups</li>
            <li>Notes</li>
          </ul>
        </article>

        <article className="lp-step" data-reveal>
          <div className="lp-step-head">
            <span className="lp-step-n">02</span>
            <h3>Record a favour</h3>
          </div>
          <p>
            Given or received, with the day it happened and where it stands:
            pending, partly returned, returned, or never expected back. One
            line of description is the whole form.
          </p>
          <ul className="lp-tags">
            <li>Direction</li>
            <li>Date</li>
            <li>Status</li>
            <li>Who it was with</li>
          </ul>
        </article>

        <p className="lp-hand" data-reveal>
          No money anywhere. A favour is time, help, an introduction, a lift
          home.
        </p>
      </div>
    </section>
  )
}

function Rooms() {
  return (
    <section className="lp-rooms" data-motion="horizontal">
      <div className="lp-rooms-sticky">
        <div className="lp-wrap lp-rooms-head">
          <p className="lp-kicker">Five rooms</p>
          <h2 className="lp-h2">
            Small enough to read <em>without scrolling</em>.
          </h2>
        </div>
        <div className="lp-track" data-track>
          {ROOMS.map((room) => (
            <article key={room.name} className="lp-room">
              <span className="lp-room-n">{room.n}</span>
              <h3>{room.name}</h3>
              <p>{room.line}</p>
              <small>{room.note}</small>
              <div className="lp-mock" aria-hidden="true">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="lp-mock-row">
                    <span className="lp-mock-avatar" />
                    <span className="lp-mock-lines">
                      <i style={{ width: `${62 - row * 12}%` }} />
                      <i style={{ width: `${38 + row * 9}%` }} />
                    </span>
                    <span className="lp-mock-pill" />
                  </div>
                ))}
              </div>
            </article>
          ))}
          <div className="lp-track-end" aria-hidden="true" />
        </div>
        <div className="lp-wrap lp-rail" aria-hidden="true">
          <i />
        </div>
      </div>
    </section>
  )
}

function Patterns() {
  return (
    <section className="lp-section" id="insights">
      <div className="lp-wrap lp-two">
        <div>
          <p className="lp-kicker" data-reveal>
            Observations
          </p>
          <h2 className="lp-h2" data-reveal>
            It counts. <br />
            It does not <em>guess</em>.
          </h2>
          <p className="lp-body" data-reveal>
            Insights are computed in your browser from the rows you entered.
            Nothing is inferred from behaviour, nothing is modelled, and no
            suggestion appears until there are at least five people to look at.
          </p>
          <p className="lp-body" data-reveal>
            Dismiss anything you disagree with and it stays quiet for two weeks.
          </p>
        </div>
        <ul className="lp-quotes" data-reveal>
          {PATTERNS.map((pattern, index) => (
            <li key={pattern} style={{ '--i': index } as never}>
              <span className="lp-quote-mark" aria-hidden="true">
                “
              </span>
              {pattern}
            </li>
          ))}
          <li className="lp-quote-foot">
            Example lines, from a 29-person orbit.
          </li>
        </ul>
      </div>
    </section>
  )
}

function Privacy() {
  return (
    <section className="lp-dark" id="privacy">
      <div className="lp-wrap lp-two">
        <div>
          <p className="lp-kicker lp-kicker-light">Privacy</p>
          <h2 className="lp-h2 lp-h2-light">
            It knows things about other people.
          </h2>
          <p className="lp-body lp-body-light">
            So it opens only for you. Not a workspace, not a team plan, not a
            profile anyone can look up — one account with one orbit inside it.
          </p>
        </div>
        <ul className="lp-facts">
          {[
            'Every row is guarded by a database policy that compares the owner against your signed-in user. Another account cannot read it, even with the public key.',
            'No sharing, no public profiles, no feed, no messages to anyone else. Orbit never emails your contacts.',
            'Export the whole thing as JSON, or people and favours as CSV, whenever you want to leave.',
            'The desktop app keeps working with no connection at all; the record is yours locally as well as in your account.',
          ].map((fact) => (
            <li key={fact} data-reveal>
              <span className="lp-tick" aria-hidden="true">
                ✓
              </span>
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Everywhere() {
  const surfaces = [
    {
      name: 'Web',
      body: 'Opens in any browser. Sign in and your orbit is there, on the same account.',
      meta: 'No install',
    },
    {
      name: 'Android',
      body: 'A signed APK. The app checks for new releases and hands the download to the system installer.',
      meta: 'APK · 1.0.0',
    },
    {
      name: 'Windows',
      body: 'A desktop app that serves itself offline, and updates itself in place when a release lands.',
      meta: 'Installer · 1.0.0',
    },
  ]
  return (
    <section className="lp-section">
      <div className="lp-wrap">
        <p className="lp-kicker" data-reveal>
          Everywhere you already are
        </p>
        <h2 className="lp-h2" data-reveal>
          One record, <em>three</em> doors.
        </h2>
        <div className="lp-surfaces">
          {surfaces.map((surface, index) => (
            <article
              key={surface.name}
              className="lp-surface"
              data-reveal
              style={{ '--d': `${index * 90}ms` } as never}
            >
              <div className="lp-surface-top">
                <h3>{surface.name}</h3>
                <span className="lp-meta">{surface.meta}</span>
              </div>
              <p>{surface.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Start() {
  return (
    <section className="lp-start">
      <div className="lp-start-glow" aria-hidden="true" />
      <div className="lp-wrap lp-start-inner">
        <Mark className="size-8 text-accent" />
        <h2 className="lp-start-title" data-reveal>
          Start with <em>one person</em>.
        </h2>
        <p className="lp-lede lp-lede-center" data-reveal>
          Add a name tonight. Record the first favour when it happens. The
          patterns arrive on their own, once there is something to count.
        </p>
        <div className="lp-actions lp-actions-center" data-reveal>
          <a href={APP_URL} className="lp-btn lp-btn-primary">
            Open Orbit
            <span className="lp-arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
        <p className="lp-fine">Free to use. No card. Your rows stay yours.</p>
      </div>
    </section>
  )
}

export function Landing() {
  const root = useRef<HTMLDivElement>(null)
  useMotion(root)

  return (
    <div className="lp" ref={root}>
      <a href="#lp-main" className="lp-skip">
        Skip to content
      </a>

      <header className="lp-nav">
        <div className="lp-wrap">
          <div className="lp-nav-pill">
            <a href="/" className="lp-brand" aria-label="Orbit home">
              <Mark className="size-[22px] text-accent" />
              <span>Orbit</span>
            </a>
            <nav className="lp-nav-links" aria-label="Sections">
              <a href="#why">Why</a>
              <a href="#method">How it works</a>
              <a href="#insights">Insights</a>
              <a href="#privacy">Privacy</a>
            </nav>
            <a href={APP_URL} className="lp-btn lp-btn-small">
              Open Orbit
            </a>
          </div>
        </div>
      </header>

      <main id="lp-main">
        <Hero />
        <Scatter />
        <Method />
        <Rooms />
        <Patterns />
        <Privacy />
        <Everywhere />
        <Start />
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer-inner">
          <div className="lp-brand lp-brand-quiet">
            <Mark className="size-[18px]" />
            <span>Orbit</span>
          </div>
          <p className="lp-footer-note">
            A private record of the people you know.
          </p>
          <div className="lp-footer-links">
            <a href={APP_URL}>Open Orbit</a>
            <a href="#lp-main">Back to top</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
