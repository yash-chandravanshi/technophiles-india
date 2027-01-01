import {
  ArrowRight, ArrowUpRight, Camera, ChevronDown, Plus, Minus,
  CalendarDays, Users, Building2, Layers, MapPin, Monitor, Landmark, HeartPulse, Factory,
  ShoppingBag, ShieldCheck, Cloud, BrainCircuit, Earth, Award, Mic, Ticket,
} from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from '../lib/router'

export const cx = (...c) => c.filter(Boolean).join(' ')

// Explicit map keeps the bundle small (no whole-library import).
const ICONS = {
  CalendarDays, Users, Building2, Layers, MapPin, Monitor, Landmark, HeartPulse, Factory,
  ShoppingBag, ShieldCheck, Cloud, BrainCircuit, Globe2: Earth, Award, Mic, Ticket,
}

export function Icon({ name, ...props }) {
  const C = ICONS[name] || Layers
  return <C strokeWidth={1.5} aria-hidden="true" {...props} />
}

/* ---------- Buttons ---------- */
const BTN = {
  primary: 'bg-cobalt text-white hover:bg-cobalt-hover',
  // On cobalt and night bands the call to action turns volt
  light: 'bg-volt text-night hover:bg-white',
  outline: 'border border-ink text-ink hover:bg-ink hover:text-paper',
  'outline-light': 'border border-white/70 text-white hover:bg-white hover:text-night',
  'outline-night': 'border border-night text-night hover:bg-night hover:text-volt',
}

export function Button({ to, variant = 'primary', size = 'md', icon = 'arrow', className, children, ...rest }) {
  const cls = cx(
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-150 ease-out max-w-full text-center sm:whitespace-nowrap',
    size === 'sm' ? 'min-h-11 px-5 py-2 text-sm' : 'min-h-12 px-6 py-2.5 text-base',
    BTN[variant],
    className,
  )
  const content = (
    <>
      {children}
      {icon === 'arrow' && <ArrowRight className="size-4" aria-hidden="true" />}
      {icon === 'external' && <ArrowUpRight className="size-4" aria-hidden="true" />}
    </>
  )
  if (to) return <Link to={to} className={cls} {...rest}>{content}</Link>
  return <button type="button" className={cls} {...rest}>{content}</button>
}

export function TextLink({ to, children, className, light, external, ...rest }) {
  return (
    <Link
      to={to}
      className={cx(
        'group/link inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline',
        light ? 'text-white decoration-white' : 'text-brand',
        className,
      )}
      {...rest}
    >
      {children}
      {external || /^https?:/.test(to) ? (
        <ArrowUpRight className="size-4" aria-hidden="true" />
      ) : (
        <ArrowRight className="size-4 transition-transform duration-150 group-hover/link:translate-x-0.5" aria-hidden="true" />
      )}
    </Link>
  )
}

/* ---------- Typography blocks ---------- */
/** Section label. With `time`, it reads like a slot in a printed run of show: [09:30] What we do */
export function Eyebrow({ children, light, time, className }) {
  return (
    <p className={cx('eyebrow flex items-center gap-3', light ? 'text-white' : 'text-brand', className)}>
      {time ? (
        <span className={cx('rounded-sm px-1.5 py-0.5 tabular-nums', light ? 'bg-volt text-night' : 'bg-cobalt text-white')}>{time}</span>
      ) : (
        <span aria-hidden="true" className={cx('size-1.5 shrink-0 rounded-full', light ? 'bg-volt' : 'bg-cobalt')} />
      )}
      {children}
    </p>
  )
}

export function SectionHeader({ eyebrow, time, title, intro, light, action, id, as: H = 'h2', className, align = 'split' }) {
  return (
    <div className={cx('reveal', align === 'split' ? 'grid gap-6 lg:grid-cols-12 lg:items-end' : 'max-w-3xl', className)}>
      <div className={align === 'split' ? 'lg:col-span-8' : ''}>
        {eyebrow && <Eyebrow light={light} time={time}>{eyebrow}</Eyebrow>}
        <H id={id} className={cx('mt-5 text-3xl sm:text-4xl lg:text-5xl', light ? 'text-white' : 'text-ink')}>{title}</H>
        {intro && <p className={cx('mt-4 max-w-[60ch] text-lg', light ? 'text-white/80' : 'text-muted')}>{intro}</p>}
      </div>
      {action && <div className={align === 'split' ? 'lg:col-span-4 lg:justify-self-end' : 'mt-6'}>{action}</div>}
    </div>
  )
}

/* ---------- Photo (real image or labelled placeholder) ---------- */
export function Photo({ src, alt = '', label, tone = 'warm', ratio = 'aspect-[4/3]', className, rounded = 'rounded-lg', priority, labelTop, labelRight, children }) {
  return (
    <div className={cx('ph relative overflow-hidden', `ph-${tone}`, ratio, rounded, className)}>
      {src ? (
        <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" className="ph-img absolute inset-0 size-full object-cover" />
      ) : (
        <>
          <div className="ph-fill" aria-hidden="true" />
          <span
            className={cx(
              'absolute z-10',
              labelTop ? 'top-3' : 'bottom-3',
              labelRight ? 'right-3 z-20' : 'left-3',
              'inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-sm border border-dashed px-2 py-1 text-xs',
              tone === 'warm' ? 'border-brand/40 bg-paper/85 text-brand' : 'border-white/40 bg-black/25 text-white/90',
            )}
          >
            <Camera className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Placeholder photo · {label}</span>
          </span>
        </>
      )}
      {children}
    </div>
  )
}

/* ---------- Date block (signature element) ---------- */
export function DateBlock({ day, monthYear, light, size = 'md' }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className={cx('condensed font-semibold leading-none tracking-tight', size === 'lg' ? 'text-6xl' : 'text-5xl', light ? 'text-white' : 'text-ink')}>{day}</span>
      <span className={cx('eyebrow', light ? 'text-white/80' : 'text-muted')}>{monthYear}</span>
    </div>
  )
}

/* ---------- Breadcrumbs ---------- */
export function Breadcrumbs({ crumbs, light }) {
  if (!crumbs || crumbs.length < 2) return null
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cx('eyebrow flex flex-wrap items-center gap-x-2 gap-y-1', light === 'night' ? 'text-night/75' : light ? 'text-white/75' : 'text-muted')}>
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className={light === 'night' ? 'text-night' : light ? 'text-white' : 'text-ink'}>{c.name}</span>
            ) : (
              <Link to={c.path} className="hover:underline underline-offset-4">{c.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ---------- Page hero for inner pages ---------- */
/** Inner-page intro: poster-scale title on paper, with a cobalt rule that echoes the homepage stage. */
export function PageHero({ crumbs, eyebrow, title, intro, children, aside, tone = 'light' }) {
  const dark = tone === 'dark'
  return (
    <section className={cx('relative overflow-hidden pt-32 pb-16 lg:pt-40 lg:pb-24', dark ? 'on-dark bg-night text-white' : 'border-b border-line bg-paper')}>
      {!dark && <div aria-hidden="true" className="absolute inset-x-0 top-0 h-2 bg-cobalt" />}
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className={aside ? 'lg:col-span-7' : 'lg:col-span-10'}>
          <Breadcrumbs crumbs={crumbs} light={dark} />
          {eyebrow && <Eyebrow light={dark} className="mt-10">{eyebrow}</Eyebrow>}
          <h1 className={cx('condensed mt-5 max-w-[20ch] text-5xl font-semibold sm:text-7xl lg:text-[6.5rem]', dark ? 'text-white' : 'text-ink')}>{title}</h1>
          {intro && <p className={cx('mt-6 max-w-[60ch] text-lg', dark ? 'text-white/85' : 'text-muted')}>{intro}</p>}
          {children}
        </div>
        {aside && <div className="lg:col-span-5">{aside}</div>}
      </div>
    </section>
  )
}

/* ---------- FAQ (disclosure) ---------- */
export function Faq({ items, title = 'Frequently asked questions', id = 'faq' }) {
  return (
    <section aria-labelledby={`${id}-title`} className="section">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow>Questions</Eyebrow>
          <h2 id={`${id}-title`} className="mt-5 text-4xl">{title}</h2>
        </div>
        <div className="lg:col-span-8">
          <ul className="divide-y divide-line border-y border-line">
            {items.map(([q, a]) => (
              <FaqItem key={q} q={q} a={a} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <li>
      <h3 className="font-sans text-lg font-medium tracking-normal">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-start justify-between gap-6 py-5 text-left text-ink hover:text-brand"
        >
          <span>{q}</span>
          {open ? <Minus className="mt-1 size-5 shrink-0 text-brand" aria-hidden="true" /> : <Plus className="mt-1 size-5 shrink-0 text-brand" aria-hidden="true" />}
        </button>
      </h3>
      {/* Answer stays in the DOM (hidden attr until-found) so crawlers and answer engines can read it */}
      <div id={id} hidden={!open} className="pb-6 pr-10 text-muted prose-tp">
        <p>{a}</p>
      </div>
    </li>
  )
}

/* ---------- Placeholder notice for content that needs input ---------- */
export function PlaceholderNote({ children, light }) {
  return (
    <p className={cx('inline-flex items-center gap-2 rounded-sm border border-dashed px-3 py-1.5 text-xs', light ? 'border-white/40 text-white/80' : 'border-brand/40 text-brand')}>
      <span className="font-mono font-medium uppercase tracking-wider">Placeholder</span>
      <span>{children}</span>
    </p>
  )
}

export function Disclosure({ label, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1 text-sm font-medium text-brand">
        {label}
        <ChevronDown className={cx('size-4 transition-transform duration-150', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  )
}

/*
 * Partner logos, one size everywhere.
 *
 * Uploads arrive at every shape and resolution, so a fixed height with
 * object-contain is what makes a row of them look deliberate: each occupies
 * the same visual weight, none is stretched, and a very wide wordmark is
 * capped rather than allowed to dwarf the rest.
 *
 * No plate, no border. In dark mode a dark logo on a near-black background
 * would disappear, so logos are flattened to a white silhouette there, which
 * is the usual treatment for a logo wall and reads as intentional.
 */
export const LOGO_IMG = [
  'h-9 w-auto max-w-[150px] object-contain sm:h-10 sm:max-w-[180px]',
  /* Partners send a mix of transparent PNGs and JPGs with a baked-in white
     background. Multiply drops that white into the warm paper, so a JPG stops
     showing as a pale rectangle among the transparent ones. */
  'mix-blend-multiply',
  /* Dark mode cannot use the same trick: most of these marks are dark, and
     inverting them turns any white-backed JPG into a solid white block. A snug
     light plate behind the logo itself is what works for both kinds. */
  'dark:mix-blend-normal dark:rounded-md dark:bg-white dark:p-2',
].join(' ')

/** A partner with no logo falls back to its name, set at the same height. */
export function PartnerLogo({ name, logo }) {
  if (!logo) return <span className="font-display text-lg font-medium tracking-tight text-muted">{name}</span>
  return <img src={logo} alt={name} loading="lazy" decoding="async" className={LOGO_IMG} />
}
