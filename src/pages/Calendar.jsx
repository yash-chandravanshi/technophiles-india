import { useState } from 'react'
import { ArrowRight, ArrowUpRight, BellRing, Check, Copy, Download, RefreshCw, Smartphone } from 'lucide-react'
import { TOPICS, eventTopics, SERIES } from '../data/events'
import { formatDate, weekday, dateBlock, isUpcoming } from '../lib/format'
import { Link, MODE, scrollToId } from '../lib/router'
import {
  CAL_YEAR, calendarEvents, calendarName, icsPath, icsFileName, webcalUrl,
  googleSubscribeUrl, googleEventUrl, downloadIcs, calendarFaqs,
} from '../lib/calendar'
import { PageHero, Faq, PlaceholderNote, cx } from '../components/ui'
import { TicketKey, ticketTone } from '../components/events'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthOf = (e) => Number(e.start.slice(5, 7)) - 1

/** Track picker: all events or one audience. */
function Tracks({ track, setTrack }) {
  const options = [[null, 'All events', calendarEvents().length], ...Object.entries(TOPICS).map(([k, t]) => [k, t.label, calendarEvents(k).length])].filter(
    (o) => o[2] > 0,
  )
  return (
    <fieldset>
      <legend className="eyebrow mb-3 text-muted">Show events for</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([k, label, n]) => (
          <button
            key={label}
            type="button"
            aria-pressed={track === k}
            onClick={() => setTrack(k)}
            className={cx(
              'inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-150',
              track === k ? 'border-ink bg-ink text-paper' : 'border-line bg-raised text-ink hover:border-brand hover:text-brand',
            )}
          >
            {label}
            <span className={cx('font-mono text-xs tabular-nums', track === k ? 'text-paper/75' : 'text-muted')}>{n}</span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/** The "add to calendar" ticket for the chosen track. */
function AddPanel({ track, events }) {
  const [copied, setCopied] = useState(false)
  const name = track ? TOPICS[track].label : `all ${CAL_YEAR} events`
  const link = webcalUrl(track)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      document.getElementById('cal-link')?.select()
    }
  }
  const download = (ev) => {
    ev.preventDefault()
    downloadIcs(events, icsFileName(track), calendarName(track))
  }
  return (
    <div className="on-dark mt-8 grid overflow-hidden rounded-xl bg-night text-white lg:grid-cols-[17rem_1fr]">
      {/* Stub */}
      <div className="flex flex-col justify-between gap-6 bg-volt p-6 text-night sm:p-8">
        <p className="eyebrow">Admit {track ? 'your track' : 'all'} · {CAL_YEAR}</p>
        <p>
          <span className="condensed block text-8xl font-semibold leading-none tabular-nums" aria-hidden="true">{events.length}</span>
          <span className="eyebrow mt-2 block">{events.length === 1 ? 'event' : 'events'} · {track ? TOPICS[track].label : 'every track'}</span>
        </p>
      </div>
      {/* Body */}
      <div className="border-t-2 border-dashed border-white/25 p-6 sm:p-8 lg:border-l-2 lg:border-t-0">
        <h2 id="add-title" className="text-3xl text-white sm:text-4xl">Add {name} to your calendar</h2>
        <p className="mt-3 max-w-[60ch] text-white/80">
          One click adds {events.length === 1 ? 'the event' : `all ${events.length} events`}. Your calendar keeps itself up to date if a date or venue changes.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={googleSubscribeUrl(track)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-volt px-6 py-2.5 font-medium text-night transition-colors duration-150 hover:bg-white"
          >
            Add to Google Calendar <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <a
            href={link}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/70 px-6 py-2.5 font-medium text-white transition-colors duration-150 hover:bg-white hover:text-night"
          >
            Apple Calendar &amp; iPhone
          </a>
          <a
            href={icsPath(track)}
            download={icsFileName(track)}
            onClick={download}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/70 px-6 py-2.5 font-medium text-white transition-colors duration-150 hover:bg-white hover:text-night"
          >
            <Download className="size-4" aria-hidden="true" /> Download .ics
          </a>
        </div>

        <div className="mt-6 max-w-xl">
          <label htmlFor="cal-link" className="eyebrow text-white/75">Calendar link for Outlook and other apps</label>
          <div className="mt-2 flex gap-2">
            <input
              id="cal-link"
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
              className="h-11 min-w-0 flex-1 rounded-sm border border-white/30 bg-white/5 px-3 font-mono text-sm text-white"
            />
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/70 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-white hover:text-night"
            >
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
            </button>
          </div>
        </div>

        <ul className="mt-8 grid gap-5 border-t border-white/15 pt-6 text-sm text-white/80 md:grid-cols-3">
          <li className="flex gap-3">
            <RefreshCw className="mt-0.5 size-5 shrink-0 text-volt" aria-hidden="true" />
            <span><span className="font-medium text-white">Stays current.</span> New dates, venues and timings reach your calendar automatically.</span>
          </li>
          <li className="flex gap-3">
            <BellRing className="mt-0.5 size-5 shrink-0 text-volt" aria-hidden="true" />
            <span><span className="font-medium text-white">Reminders.</span> A week before and the day before, at 9 am. In Google Calendar, switch them on once (see below).</span>
          </li>
          <li className="flex gap-3">
            <Smartphone className="mt-0.5 size-5 shrink-0 text-volt" aria-hidden="true" />
            <span><span className="font-medium text-white">On your phone.</span> Add it once and it syncs to the Google Calendar or iPhone Calendar app.</span>
          </li>
        </ul>

        {MODE === 'hash' && (
          <div className="mt-6">
            <PlaceholderNote light>Preview: Download works now. Google and Apple subscriptions start working once the site is live at technophilesindia.com, where the calendar files are published.</PlaceholderNote>
          </div>
        )}
      </div>
    </div>
  )
}

/** Twelve months at a glance; each marker jumps to its month. */
function YearStrip({ events }) {
  return (
    <ol className="mt-10 grid grid-cols-4 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-6 lg:grid-cols-12" aria-label={`${CAL_YEAR} at a glance`}>
      {MONTHS.map((m, i) => {
        const list = events.filter((e) => monthOf(e) === i)
        return (
          <li key={m} className="flex min-h-28 flex-col gap-2 bg-raised p-3">
            <span className={cx('eyebrow', list.length ? 'text-ink' : 'text-muted')}>{m.slice(0, 3)}</span>
            {list.map((e) => (
              <button
                key={e.slug}
                type="button"
                onClick={() => scrollToId(`ev-${e.slug}`)}
                className={cx('flex items-baseline gap-1.5 rounded-md px-2 py-1 text-left transition-transform duration-150 hover:-translate-y-0.5', ticketTone(e).stub)}
              >
                <span className="condensed text-2xl font-semibold leading-none tabular-nums">{dateBlock(e.start, e.end).day}</span>
                <span className="sr-only">{e.title}, {formatDate(e.start, e.end)}</span>
              </button>
            ))}
          </li>
        )
      })}
    </ol>
  )
}

function CalendarRow({ e }) {
  const tone = ticketTone(e)
  const { day } = dateBlock(e.start, e.end)
  const s = SERIES[e.series]
  const past = !isUpcoming(e)
  return (
    <li id={`ev-${e.slug}`} className="reveal lift scroll-mt-28">
      <article className="grid overflow-hidden rounded-lg bg-raised sm:grid-cols-[10rem_1fr]">
        <div className={cx('flex items-end justify-between gap-3 p-5 sm:flex-col sm:items-start', tone.stub)}>
          <p className="eyebrow">{weekday(e.start)}{e.end ? `–${weekday(e.end)}` : ''}</p>
          <p className="condensed text-6xl font-semibold leading-none tracking-tight tabular-nums">{day}</p>
        </div>
        <div className="border-t-2 border-dashed border-line p-5 sm:border-l-2 sm:border-t-0 sm:p-6">
          <p className="eyebrow text-brand">{eventTopics(e).map((t) => TOPICS[t].label).join(' · ')}</p>
          <h3 className="mt-2 font-display text-2xl font-medium tracking-tight text-ink">
            <Link to={`/events/${e.slug}`} className="hover:text-brand">{e.title}</Link>
          </h3>
          <p className="mt-1 text-muted">
            {formatDate(e.start, e.end, { long: true })} · {e.venue ? `${e.venue}, ${e.city}` : `${e.city} · venue to be announced`}
          </p>
          {e.note && <p className="mt-1 text-sm text-muted">{e.note}</p>}
          <p className="mt-3 max-w-[70ch] text-sm text-ink"><span className="font-medium">For:</span> {e.audience || s.audience}</p>
          {!past && (
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href={googleEventUrl(e)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-ink hover:text-paper"
              >
                Add to Google Calendar <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => downloadIcs([e], `${e.slug}.ics`, e.title)}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 hover:underline"
              >
                <Download className="size-4" aria-hidden="true" /> Download .ics
              </button>
              <Link to={`/events/${e.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 hover:underline">
                Details &amp; registration <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </article>
    </li>
  )
}

const REMINDER_STEPS = [
  {
    app: 'Google Calendar',
    steps: [
      'On a computer, click Add to Google Calendar, then Add. (Google only lets you add calendar links on a computer; it then syncs to the phone app.)',
      `Open Settings, choose “${calendarName()}” under Other calendars.`,
      'Under All-day event notifications, add “1 day before at 9 am” (and a week before if you like).',
    ],
  },
  {
    app: 'iPhone, iPad & Mac',
    steps: ['Tap Apple Calendar & iPhone, then Subscribe.', 'Reminders a week before and the day before are already included.', 'Change or remove them under the calendar’s alert settings.'],
  },
  {
    app: 'Outlook',
    steps: ['Copy the calendar link.', 'In Outlook, choose Add calendar → Subscribe from web, and paste it.', 'Or download the .ics file and open it to import with reminders.'],
  },
]

export default function Calendar({ meta }) {
  const [track, setTrack] = useState(null)
  const all = calendarEvents()
  const events = calendarEvents(track)
  const cityCount = new Set(all.map((e) => e.city)).size
  const trackCount = Object.keys(TOPICS).filter((k) => calendarEvents(k).length).length
  const months = MONTHS.map((m, i) => [m, events.filter((e) => monthOf(e) === i)]).filter(([, l]) => l.length)

  return (
    <>
      <PageHero
        crumbs={meta.crumbs}
        eyebrow="Event calendar"
        title={`Event Calendar ${CAL_YEAR}`}
        intro={`Every Technophiles India conference in ${CAL_YEAR}, by track: CIO, DevOps, CISO, AI and GCC. Add the whole year or just your track to Google Calendar, Apple Calendar or Outlook, and get a reminder before each event.`}
      >
        <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
          {[[all.length, 'Events'], [cityCount, 'Cities'], [trackCount, 'Tracks']].map(([n, l]) => (
            <div key={l} className="flex flex-col">
              <dt className="eyebrow order-2 mt-1 text-muted">{l}</dt>
              <dd className="condensed order-1 text-6xl font-semibold leading-none text-ink tabular-nums">{n}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <section aria-labelledby="add-title" className="pt-12 lg:pt-16">
        <div className="wrap">
          <Tracks track={track} setTrack={setTrack} />
          <AddPanel track={track} events={events} />
        </div>
      </section>

      <section aria-labelledby="prog-title" className="section pt-16 lg:pt-20">
        <div className="wrap">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="prog-title" className="text-4xl lg:text-5xl">
              {track ? `${TOPICS[track].label} events` : 'The year'} in {CAL_YEAR}
            </h2>
            <TicketKey />
          </div>
          <YearStrip events={events} />

          <div className="mt-16 grid gap-16">
            {months.map(([m, list]) => (
              <section key={m} aria-labelledby={`m-${m}`} className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                <h3 id={`m-${m}`} className="lg:col-span-3">
                  <span className="condensed block text-6xl font-semibold leading-none text-ink lg:sticky lg:top-28">{m}</span>
                </h3>
                <ul className="grid gap-5 lg:col-span-9">
                  {list.map((e) => <CalendarRow key={e.slug} e={e} />)}
                </ul>
              </section>
            ))}
          </div>

          <p className="mt-16 rounded-xl bg-surface p-6 text-muted">
            Invitation-only CXO roundtables run through the year and are not in this calendar.{' '}
            <Link to="/what-we-do/cxo-roundtables" className="font-medium text-brand underline-offset-4 hover:underline">About CXO roundtables</Link>
          </p>
        </div>
      </section>

      <section aria-labelledby="rem-title" className="section bg-surface">
        <div className="wrap">
          <p className="eyebrow text-brand">Reminders</p>
          <h2 id="rem-title" className="mt-4 max-w-3xl text-4xl lg:text-5xl">Never miss an event: switch on reminders</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {REMINDER_STEPS.map((r) => (
              <li key={r.app} className="rounded-xl bg-raised p-6 sm:p-8">
                <h3 className="font-display text-2xl font-medium tracking-tight">{r.app}</h3>
                <ol className="mt-5 grid gap-4">
                  {r.steps.map((st, i) => (
                    <li key={st} className="flex gap-4 text-sm text-ink">
                      <span className="eyebrow pt-0.5 text-brand tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Faq items={calendarFaqs()} id="cal-faq" title={`About the ${CAL_YEAR} calendar`} />
    </>
  )
}
