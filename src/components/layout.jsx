import { ChevronDown, Menu, X, Mail, Phone, MapPin, Moon, Sun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NAV, SITE } from '../data/site'
import { SERVICES } from '../data/content'
import { upcomingEvents } from '../data/events'
import { formatDate, TODAY } from '../lib/format'
import { Link, useRouter } from '../lib/router'
import { cx } from './ui'
import { BrandLogo } from './brand'

/** The primary logo, inlined so it follows the header's text colour: White over the cobalt
 *  hero and on Night, Ink on the paper header (Ink turns light in the dark theme). */
export function Logo({ light, large, className }) {
  return (
    <span className={cx('block', light ? 'text-white' : 'text-ink', className)}>
      <BrandLogo className={cx('block w-auto', large ? 'h-9' : 'h-8')} />
    </span>
  )
}

/** Light/dark switch. The theme is set on <html> before first paint (index.html), so the
 *  icons swap with CSS and nothing here depends on the theme during prerendering. */
function ThemeToggle({ overlay }) {
  const [dark, setDark] = useState(null)
  useEffect(() => setDark(document.documentElement.dataset.theme === 'dark'), [])
  const toggle = () => {
    const next = !(document.documentElement.dataset.theme === 'dark')
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    try {
      localStorage.setItem('tp-theme', next ? 'dark' : 'light')
    } catch {
      /* storage unavailable: the choice lasts for this visit */
    }
    setDark(next)
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Dark theme"
      aria-pressed={dark === null ? undefined : dark}
      title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cx('inline-grid size-11 place-items-center rounded-md transition-colors duration-150', overlay ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-surface')}
    >
      <Moon className="size-5 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-5 dark:block" aria-hidden="true" />
    </button>
  )
}

const isActive = (path, to) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`))

function Dropdown({ item, path, overlay }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const btn = useRef(null)
  const timer = useRef()
  const active = isActive(path, item.to) || item.children.some((c) => isActive(path, c.to))

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const onDoc = (e) => !wrap.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btn.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <li
      ref={wrap}
      className="relative"
      onMouseEnter={() => {
        clearTimeout(timer.current)
        setOpen(true)
      }}
      onMouseLeave={() => {
        timer.current = setTimeout(() => setOpen(false), 150)
      }}
      onBlur={(e) => !wrap.current?.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={`menu-${item.label}`}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-sm px-2 text-sm font-medium transition-colors duration-150',
          overlay ? 'text-white hover:text-white/75' : active ? 'text-brand' : 'text-ink hover:text-brand',
        )}
      >
        {item.label}
        <ChevronDown className={cx('size-4 transition-transform duration-150', open && 'rotate-180')} aria-hidden="true" />
      </button>
      <div
        id={`menu-${item.label}`}
        hidden={!open}
        className="absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-2"
      >
        <ul className="rounded-md border border-line bg-paper p-2 shadow-card">
          <li>
            <Link to={item.to} className="block rounded-sm px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface hover:text-brand">
              {item.to === '/events' ? 'All events' : `${item.label} — overview`}
            </Link>
          </li>
          {item.children
            .filter((c) => c.to !== item.to)
            .map((c) => (
              <li key={c.to}>
                <Link
                  to={c.to}
                  aria-current={path === c.to ? 'page' : undefined}
                  className={cx('block rounded-sm px-3 py-2.5 text-sm hover:bg-surface hover:text-brand', path === c.to ? 'text-brand' : 'text-ink')}
                >
                  {c.label}
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </li>
  )
}

export function Header() {
  const { path } = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuBtn = useRef(null)
  const panel = useRef(null)
  const overlay = path === '/' && !scrolled && !menuOpen

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => setMenuOpen(false), [path])

  useEffect(() => {
    if (!menuOpen) return
    document.body.style.overflow = 'hidden'
    const first = panel.current?.querySelector('a, button')
    first?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
      if (e.key === 'Tab' && panel.current) {
        const els = [...panel.current.querySelectorAll('a, button')]
        const [a, z] = [els[0], els[els.length - 1]]
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault()
          z.focus()
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault()
          a.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      menuBtn.current?.focus()
    }
  }, [menuOpen])

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-200',
        overlay ? 'on-dark bg-transparent' : 'border-b border-line bg-paper',
      )}
    >
      <div className="wrap flex h-20 items-center justify-between gap-4">
        <Link to="/" aria-label="Technophiles India — home" className="shrink-0">
          <Logo light={overlay} />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) =>
              item.children ? (
                <Dropdown key={item.label} item={item} path={path} overlay={overlay} />
              ) : (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={path === item.to ? 'page' : undefined}
                    className={cx(
                      'inline-flex h-11 items-center whitespace-nowrap rounded-sm px-2 text-sm font-medium transition-colors duration-150',
                      overlay ? 'text-white hover:text-white/75' : isActive(path, item.to) ? 'text-brand' : 'text-ink hover:text-brand',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <ThemeToggle overlay={overlay} />
          <Link
            to="/contact"
            className={cx(
              'hidden h-11 items-center whitespace-nowrap rounded-full px-5 font-mono text-xs font-medium uppercase tracking-wider transition-colors duration-150 sm:inline-flex',
              overlay ? 'bg-volt text-night hover:bg-white' : 'bg-cobalt text-white hover:bg-cobalt-hover',
            )}
          >
            Let’s collaborate
          </Link>
          <button
            ref={menuBtn}
            type="button"
            className={cx('inline-grid size-11 place-items-center rounded-md xl:hidden', overlay ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-surface')}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile / tablet drawer */}
      <div hidden={!menuOpen} className="xl:hidden">
        <div className="fixed inset-0 z-40 bg-black/50" aria-hidden="true" onClick={() => setMenuOpen(false)} />
        <div
          id="mobile-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto bg-paper"
        >
          <div className="flex h-20 items-center justify-between border-b border-line px-5">
            <Logo />
            <button type="button" onClick={() => setMenuOpen(false)} className="inline-grid size-11 place-items-center rounded-md text-ink hover:bg-surface" aria-label="Close menu">
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 px-5 py-4">
            <ul className="divide-y divide-line">
              {NAV.map((item) => (
                <li key={item.label} className="py-1">
                  <Link to={item.to} className={cx('flex min-h-12 items-center text-lg font-medium', isActive(path, item.to) ? 'text-brand' : 'text-ink')}>
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="mb-2 ml-1 border-l border-line pl-4">
                      {item.children.map((c) => (
                          <li key={c.to}>
                            <Link to={c.to} className={cx('flex min-h-11 items-center text-sm', path === c.to ? 'text-brand' : 'text-muted')}>
                              {c.label}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-line p-5">
            <Link to="/contact" className="flex h-12 items-center justify-center rounded-full bg-cobalt font-mono text-sm font-medium uppercase tracking-wider text-white hover:bg-cobalt-hover">
              Let’s collaborate
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  const next = upcomingEvents().filter((e) => e.kind === 'conference').slice(0, 4)
  const col = 'text-sm text-white/80 hover:text-white hover:underline underline-offset-4'
  return (
    <footer className="on-dark bg-night text-white">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Logo light large />
          <p className="mt-6 max-w-sm text-sm text-white/80">
            Technophiles India brings India’s technology leaders together through conferences, awards, CXO roundtables, bespoke experiences and the Silicon Voices podcast.
          </p>
          <address className="mt-6 grid gap-3 text-sm not-italic text-white/80">
            <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 hover:text-white"><Mail className="size-4 text-volt" aria-hidden="true" />{SITE.email}</a>
            <a href={SITE.phoneHref} className="inline-flex items-center gap-2 hover:text-white"><Phone className="size-4 text-volt" aria-hidden="true" />{SITE.phone}</a>
            <span className="inline-flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-volt" aria-hidden="true" />{SITE.address.street}, {SITE.address.city} {SITE.address.postalCode}</span>
          </address>
          <p className="eyebrow mt-8 text-white/60">Follow Technophiles India</p>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Social media">
            {SITE.social.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name} (opens in a new tab)`} title={s.name} className="grid size-11 place-items-center rounded-full border border-white/30 hover:border-volt hover:bg-volt hover:text-night">
                  <SocialMark name={s.name} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <FooterCol title="Explore" className="lg:col-span-2">
          {[['About Us', '/about'], ['Events', '/events'], ['Past Events', '/events/past'], ['Event Calendar 2027', '/event-calendar-2027'], ['Our Partners', '/partners'], ['Insights & Media', '/insights'], ['Blog', '/blog'], ['Contact Us', '/contact']].map(([l, t]) => (
            <li key={t}><Link to={t} className={col}>{l}</Link></li>
          ))}
        </FooterCol>

        <FooterCol title="What we do" className="lg:col-span-3">
          {SERVICES.map((s) => (
            <li key={s.slug}><Link to={`/what-we-do/${s.slug}`} className={col}>{s.title}</Link></li>
          ))}
        </FooterCol>

        <FooterCol title="Upcoming events" className="lg:col-span-3">
          {next.map((e) => (
            <li key={e.slug}>
              <Link to={`/events/${e.slug}`} className={col}>{e.title}</Link>
              <span className="block text-xs text-white/75">{formatDate(e.start, e.end)} · {e.city}</span>
            </li>
          ))}
          <li className="pt-2">
            <p className="eyebrow text-volt">Silicon Voices</p>
            <Link to="/silicon-voices" className={cx(col, 'mt-1 inline-block')}>Watch conversations with technology leaders</Link>
          </li>
        </FooterCol>
      </div>
      {/* Sign-off: the wordmark, set as large as the page allows */}
      <div aria-hidden="true" className="wrap @container select-none overflow-hidden">
        <p className="condensed whitespace-nowrap pb-[0.12em] text-center text-[27cqi] font-semibold leading-none tracking-tight text-cobalt">technophiles</p>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-3 py-6 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {TODAY.slice(0, 4)} Technophiles India. All rights reserved.</p>
          <ul className="flex gap-6">
            <li><Link to="/privacy" className="hover:text-white hover:underline">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white hover:underline">Terms & Conditions</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, children, className }) {
  return (
    <div className={className}>
      <h2 className="eyebrow text-volt">{title}</h2>
      <ul className="mt-5 grid gap-3">{children}</ul>
    </div>
  )
}

const SOCIAL_PATHS = {
  LinkedIn: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z',
  X: 'M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.48l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.3 19.5h2.04L6.48 3.24H4.3l13.3 17.41z',
  Instagram: 'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.12 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.12a5.86 5.86 0 0 0 2.13 1.39c.76.29 1.63.5 2.91.55C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.55a5.86 5.86 0 0 0 2.12-1.39 5.86 5.86 0 0 0 1.39-2.12c.29-.76.5-1.64.55-2.91.06-1.28.08-1.69.08-4.95s-.02-3.67-.08-4.95c-.06-1.27-.26-2.15-.55-2.91a5.86 5.86 0 0 0-1.39-2.13A5.86 5.86 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z',
  YouTube: 'M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z',
  Facebook: 'M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.62 23.1 24 18.1 24 12.07z',
  Pinterest: 'M12 0a12 12 0 0 0-4.37 23.17c-.1-.94-.2-2.4.04-3.43l1.4-5.96s-.35-.71-.35-1.78c0-1.66.97-2.9 2.17-2.9 1.02 0 1.52.77 1.52 1.69 0 1.03-.66 2.57-1 4-.28 1.2.6 2.17 1.78 2.17 2.13 0 3.77-2.25 3.77-5.5 0-2.87-2.07-4.88-5.02-4.88-3.42 0-5.43 2.57-5.43 5.22 0 1.03.4 2.14.89 2.74.1.12.11.22.08.34l-.33 1.36c-.05.22-.18.27-.4.16-1.5-.7-2.43-2.89-2.43-4.65 0-3.78 2.75-7.26 7.92-7.26 4.16 0 7.4 2.97 7.4 6.93 0 4.13-2.6 7.46-6.22 7.46-1.21 0-2.36-.63-2.75-1.38l-.75 2.85c-.27 1.04-1 2.35-1.49 3.15A12 12 0 1 0 12 0z',
}

function SocialMark({ name }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="currentColor" aria-hidden="true">
      <path d={SOCIAL_PATHS[name]} />
    </svg>
  )
}
