import { useMemo, useState } from 'react'
import { SearchX } from 'lucide-react'
import { upcomingEvents, pastEvents, eventTopics, TOPICS } from '../data/events'
import { FAQ_GENERAL } from '../data/content'
import { year } from '../lib/format'
import { Link } from '../lib/router'
import { PageHero, Faq, Button, cx } from '../components/ui'
import { EventGrid, TicketKey } from '../components/events'

const FORMATS = { all: 'All formats', conference: 'Conferences', roundtable: 'Roundtables' }

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        'inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-150',
        active ? 'border-ink bg-ink text-paper' : 'border-line bg-raised text-ink hover:border-brand hover:text-brand',
      )}
    >
      {children}
    </button>
  )
}

export default function Events({ meta, path }) {
  const past = path === '/events/past'
  const all = past ? pastEvents() : upcomingEvents()
  const [topic, setTopic] = useState('all')
  const [format, setFormat] = useState('all')
  const [city, setCity] = useState('')
  const cityOptions = useMemo(() => [...new Set(all.map((e) => e.city))].sort(), [all])

  const list = all.filter(
    (e) => (topic === 'all' || eventTopics(e).includes(topic)) && (format === 'all' || e.kind === format) && (!city || e.city === city),
  )
  const filtered = topic !== 'all' || format !== 'all' || city
  const clear = () => {
    setTopic('all')
    setFormat('all')
    setCity('')
  }

  // Past events grouped by year
  const groups = past ? [...new Set(list.map((e) => year(e.start)))].map((y) => [y, list.filter((e) => year(e.start) === y)]) : null

  return (
    <>
      <PageHero
        crumbs={meta.crumbs}
        eyebrow={past ? 'Past events' : 'Events calendar'}
        title={past ? 'Past technology events' : 'Technology & business events in India'}
        intro={
          past
            ? 'Conferences, award nights and roundtables we have produced across Mumbai, Bengaluru, Delhi, Hyderabad and beyond.'
            : 'Conferences, award nights and closed-door roundtables for CIOs, CISOs, DevOps, AI and GCC leaders — in Mumbai, Bengaluru, Delhi, Hyderabad, Pune and Goa.'
        }
      >
        <nav aria-label="Event views" className="mt-8">
          <ul className="inline-flex rounded-full border border-line bg-raised p-1">
            {[['Upcoming', '/events'], ['Past', '/events/past']].map(([l, to]) => (
              <li key={to}>
                <Link
                  to={to}
                  aria-current={path === to ? 'page' : undefined}
                  className={cx('inline-flex h-11 items-center rounded-full px-5 text-sm font-medium', path === to ? 'bg-cobalt text-white' : 'text-ink hover:text-brand')}
                >
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      <section aria-label="Events" className="section pt-12 lg:pt-16">
        <div className="wrap">
          {!past && (
            <Link
              to="/event-calendar-2027"
              className="group on-dark mb-10 flex flex-col gap-4 rounded-xl bg-night p-6 text-white transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
              <span>
                <span className="eyebrow block text-volt">Event Calendar 2027</span>
                <span className="mt-2 block font-display text-2xl font-medium tracking-tight">Add every 2027 event, or just your track, to Google Calendar</span>
              </span>
              <span className="inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-full bg-volt px-6 font-medium text-night transition-colors duration-150 group-hover:bg-white sm:self-auto">
                Open the calendar <span aria-hidden="true">→</span>
              </span>
            </Link>
          )}
          <div className="flex flex-col gap-4 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
            <fieldset>
              <legend className="eyebrow mb-3 text-muted">Topic</legend>
              <div className="flex flex-wrap gap-2">
                <Chip active={topic === 'all'} onClick={() => setTopic('all')}>All topics</Chip>
                {Object.entries(TOPICS).map(([k, t]) => (
                  <Chip key={k} active={topic === k} onClick={() => setTopic(k)}>{t.label}</Chip>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap items-end gap-4">
              <fieldset>
                <legend className="eyebrow mb-3 text-muted">Format</legend>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(FORMATS).map(([k, l]) => (
                    <Chip key={k} active={format === k} onClick={() => setFormat(k)}>{l}</Chip>
                  ))}
                </div>
              </fieldset>
              <div>
                <label htmlFor="city-filter" className="eyebrow mb-3 block text-muted">City</label>
                <select id="city-filter" value={city} onChange={(e) => setCity(e.target.value)} className="h-11 rounded-full border border-field bg-raised px-4 pr-9 text-sm text-ink">
                  <option value="">All cities</option>
                  {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted" aria-live="polite">
            {list.length} {list.length === 1 ? 'event' : 'events'}{filtered ? ' match your filters' : ''}
            {filtered && list.length > 0 && (
              <button type="button" onClick={clear} className="ml-3 font-medium text-brand underline-offset-4 hover:underline">Clear filters</button>
            )}
          </p>
          {!past && <TicketKey />}
          </div>

          {list.length === 0 ? (
            <div className="mt-8 rounded-xl border border-line bg-surface p-10 text-center">
              <SearchX className="mx-auto size-6 text-brand" aria-hidden="true" />
              <h2 className="mt-4 text-2xl">No {past ? 'past' : 'upcoming'} events match these filters</h2>
              <p className="mx-auto mt-2 max-w-md text-muted">Try another city or topic — or tell us what you’d like to attend and we’ll let you know when it’s announced.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button onClick={clear} icon={null}>Clear filters</Button>
                <Button to="/contact" variant="outline" icon={null}>Get notified</Button>
              </div>
            </div>
          ) : past ? (
            groups.map(([y, evs]) => (
              <div key={y} className="mt-12">
                <h2 className="condensed flex items-center gap-6 text-6xl font-semibold text-ink sm:text-7xl">{y}<span className="h-0 flex-1 border-t-2 border-dashed border-line" aria-hidden="true" /></h2>
                <div className="mt-6"><EventGrid events={evs} /></div>
              </div>
            ))
          ) : (
            <div className="mt-8"><EventGrid events={list} headingLevel={2} /></div>
          )}

          <div className="mt-20 rounded-xl bg-surface p-8 lg:p-10">
            <h2 className="text-3xl">Browse by topic</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {Object.entries(TOPICS).map(([k, t]) => (
                <li key={k}>
                  <Link to={t.path} className="flex h-full items-center justify-between rounded-lg border border-line bg-raised px-4 py-4 font-medium text-ink transition-colors duration-150 hover:border-brand hover:text-brand">
                    {t.label} events <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {!past && <Faq items={FAQ_GENERAL} id="events-faq" title="About our events" />}
    </>
  )
}
