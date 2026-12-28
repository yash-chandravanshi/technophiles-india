import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { SERIES, TOPICS, eventTopics } from '../data/events'
import { dateBlock, formatDate, isUpcoming, weekday } from '../lib/format'
import { Link } from '../lib/router'
import { cx } from './ui'

export function photoBrief(e) {
  if (e.kind === 'roundtable') return 'Roundtable discussion, candid'
  if (e.series.includes('devops') || e.series === 'sundowner-devops') return 'DevOps leaders at the evening'
  if (e.series === 'alphasec' || e.series === 'appsec-live') return 'Security leaders on a panel'
  if (e.series === 'gcc-connect') return 'GCC leaders in conversation'
  if (e.series === 'india-ai-day') return 'Keynote on AI, full room'
  return 'Leaders on stage, wide shot'
}

export function formatLabel(e) {
  return e.kind === 'roundtable' ? 'CXO Roundtable · Invitation only' : SERIES[e.series]?.name
}

/**
 * Ticket colour follows the audience, so the calendar can be scanned by colour:
 * DevOps = volt, security = night, CIO / AI / GCC = cobalt, roundtables = plain stock, past = grey.
 */
export function ticketTone(e) {
  if (!isUpcoming(e)) return { stub: 'bg-surface text-muted', label: 'Held' }
  if (e.kind === 'roundtable') return { stub: 'bg-raised text-ink', label: 'CXO Roundtable' }
  const t = eventTopics(e)[0]
  const label = TOPICS[t]?.label || 'Conference'
  if (t === 'devops') return { stub: 'bg-volt text-night', label }
  if (t === 'ciso') return { stub: 'bg-night text-white', label }
  return { stub: 'bg-cobalt text-white', label }
}

/** Event-page banner colour: the ticket colour, with dark stock for past events and roundtables. */
export function bannerTone(e) {
  if (!isUpcoming(e) || e.kind === 'roundtable') return { band: 'bg-night text-white', dark: true }
  const t = eventTopics(e)[0]
  if (t === 'devops') return { band: 'bg-volt text-night', dark: false }
  if (t === 'ciso') return { band: 'bg-night text-white', dark: true }
  return { band: 'bg-cobalt text-white', dark: true }
}

/** Where an event links: its own website when it has one (new tab), otherwise its page here. */
export function eventHref(e) {
  return e.site ? { href: e.site, external: true } : { href: `/events/${e.slug}`, external: false }
}

/** Standard event card, printed as a ticket: the event's banner, date stub, perforation, details. */
export function EventCard({ event, headingLevel = 3 }) {
  const H = `h${headingLevel}`
  const { day, monthYear } = dateBlock(event.start, event.end)
  const past = !isUpcoming(event)
  const tone = ticketTone(event)
  const go = eventHref(event)
  const cta = go.external ? (past ? 'Visit the event site' : 'Register on the event site') : past ? 'See highlights' : event.kind === 'roundtable' ? 'Request an invitation' : 'View event'
  return (
    <article className="group reveal relative h-full">
      <div className="lift h-full transition-transform duration-150 ease-out [container-type:inline-size] group-hover:-translate-y-1">
        <div className={cx('ticket relative flex h-full flex-col rounded-lg bg-raised', event.image ? '[--perf:calc(100cqw*0.6197+6rem)]' : '[--perf:10rem]')}>
          {event.image && (
            <div className="relative aspect-[426/264] overflow-hidden rounded-t-lg bg-night">
              <img src={event.image} alt={`${event.title} banner`} loading="lazy" decoding="async" width="426" height="264" className={cx('ph-img absolute inset-0 size-full object-cover', past && 'saturate-[.85]')} />
            </div>
          )}
          <div className={cx('flex flex-col justify-between p-5', event.image ? 'h-24' : 'h-40 rounded-t-lg', tone.stub)}>
            <p className="eyebrow flex items-start justify-between gap-3">
              <span>{tone.label}</span>
              <span className="tabular-nums">{weekday(event.start)}</span>
            </p>
            <p className="flex items-end gap-3">
              <span className={cx('condensed font-semibold leading-none tracking-tight tabular-nums', event.image ? 'text-4xl' : 'text-6xl')}>{day}</span>
              <span className="eyebrow pb-1">{monthYear}</span>
            </p>
          </div>
          <span className="perf text-ink" aria-hidden="true" />
          <div className="flex flex-1 flex-col rounded-b-lg p-5 pt-6">
            <p className="eyebrow text-muted">{formatLabel(event)}</p>
            <H className="mt-2 font-display text-xl font-medium tracking-tight text-ink">
              {go.external ? (
                <a href={go.href} target="_blank" rel="noopener" className="after:absolute after:inset-0 hover:text-brand">
                  {event.title}<span className="sr-only"> (opens the event’s website)</span>
                </a>
              ) : (
                <Link to={go.href} className="after:absolute after:inset-0 hover:text-brand">{event.title}</Link>
              )}
            </H>
            <p className="mt-1 text-sm text-muted">{[event.venue, event.city].filter(Boolean).join(', ')}{!event.venue && !past ? ' · Venue to be announced' : ''}</p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                {cta}
                {go.external ? <ArrowUpRight className="size-4" aria-hidden="true" /> : <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />}
              </span>
              {go.external && (
                <Link to={`/events/${event.slug}`} className="relative z-10 text-sm text-muted underline underline-offset-4 hover:text-ink">Details</Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

/** Compact row used in lists (past events, topic pages). */
export function EventRow({ event }) {
  return (
    <li className="group relative grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6">
      <p className="eyebrow text-muted sm:col-span-3">{formatDate(event.start, event.end)}</p>
      <div className="sm:col-span-6">
        <h3 className="font-display text-xl font-medium tracking-tight text-ink">
          <Link to={`/events/${event.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">{event.title}</Link>
        </h3>
        <p className="text-sm text-muted">{formatLabel(event)}</p>
      </div>
      <p className="text-sm text-muted sm:col-span-3 sm:text-right">{[event.venue, event.city].filter(Boolean).join(', ')}</p>
    </li>
  )
}

export function EventGrid({ events, cols = 'lg:grid-cols-3', headingLevel }) {
  return (
    <ul className={cx('grid gap-6 sm:grid-cols-2', cols)}>
      {events.map((e) => (
        <li key={e.slug}>
          <EventCard event={e} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}

/**
 * Delegate pass: a registration card with a lanyard slot and a punched perforation.
 * `behind` is the colour of the surface the pass sits on, so the slot and notches read as holes.
 */
export function Pass({ as: Tag = 'div', header, children, behind = 'bg-paper', className, ...rest }) {
  return (
    <Tag className={cx('on-light relative rounded-xl bg-raised text-ink shadow-card', className)} {...rest}>
      <span aria-hidden="true" className={cx('absolute left-1/2 top-3.5 h-2.5 w-16 -translate-x-1/2 rounded-full', behind)} />
      <div className="px-6 pb-6 pt-10 sm:px-8">{header}</div>
      <div aria-hidden="true" className="relative h-0">
        <span className={cx('absolute -left-3 top-0 size-6 -translate-y-1/2 rounded-full', behind)} />
        <span className={cx('absolute -right-3 top-0 size-6 -translate-y-1/2 rounded-full', behind)} />
        <span className="absolute inset-x-6 top-0 border-t-2 border-dashed border-line" />
      </div>
      <div className="px-6 pb-7 pt-7 sm:px-8">{children}</div>
    </Tag>
  )
}

/** Legend for the ticket colours. */
export function TicketKey({ className }) {
  return (
    <p className={cx('eyebrow flex flex-wrap items-center gap-x-5 gap-y-2 text-muted', className)}>
      <span>Ticket colours</span>
      <span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-cobalt" aria-hidden="true" />CIO, AI &amp; GCC</span>
      <span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-volt ring-1 ring-night/15" aria-hidden="true" />DevOps</span>
      <span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-night ring-1 ring-ink/20" aria-hidden="true" />Security</span>
    </p>
  )
}
