import { CalendarDays, Clock, MapPin, Users, ArrowUpRight } from 'lucide-react'
import { getEntry, SERIES, relatedEvents, nextInSeries, eventPath } from '../data/events'
import { MEDIA, PARTNERS } from '../data/content'

const norm = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '')
/* The event's own logos win; the site-wide registry is the fallback for events
   defined in the repo, which carry partner names only. */
const logoFor = (name, e) =>
  e?.partnerLogos?.[name] ||
  PARTNERS.find((p) => p.logo && (norm(p.name) === norm(name) || norm(p.name).startsWith(norm(name)) || norm(name).startsWith(norm(p.name))))?.logo
import { dateBlock, daysUntil, formatDate, initials, isUpcoming, weekday } from '../lib/format'
import { Link, scrollToId } from '../lib/router'
import { Breadcrumbs, Eyebrow, Photo, Button, PlaceholderNote, cx } from '../components/ui'
import { EventCard, Pass, formatLabel, bannerTone } from '../components/events'
import { RegistrationForm } from '../components/forms'
import { YouTube } from '../components/media'
import { googleEventUrl, downloadIcs } from '../lib/calendar'
import { useEffect, useState } from 'react'
import { useLiveContent, stillWaiting } from '../lib/useLive'
import { PagePending } from '../components/pending'
import NotFound from './NotFound'

function Block({ id, title, children, className }) {
  return (
    <section aria-labelledby={id} className={cx('border-t border-line py-12', className)}>
      <h2 id={id} className="text-3xl lg:text-4xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

/** Keep the last partner cell from leaving an empty grey gap in a 2- or 3-column grid. */
function lastCellSpan(n) {
  if (n < 3) return ''
  const mobile = n % 2 === 1 ? 'col-span-2' : ''
  const desktop = n % 3 === 1 ? 'sm:col-span-3' : n % 3 === 2 ? 'sm:col-span-2' : 'sm:col-span-1'
  return cx(mobile, desktop)
}

/*
 * Resolves the slug before rendering anything.
 *
 * A roundtable published since the last build is not in getEntry, so the page
 * asks Sanity as well. A 404 is only correct once that answer is in: until
 * then the slug is simply unknown, not absent.
 */
export default function EventDetail({ params, meta }) {
  const live = useLiveContent()
  const e = getEntry(params.slug) || (live.roundtables || []).find((x) => x.slug === params.slug)
  if (!e) return stillWaiting(live) ? <PagePending /> : <NotFound meta={meta} />
  return <EntryPage e={e} meta={meta} />
}

function EntryPage({ e, meta }) {
  const s = SERIES[e.series]
  /* Events defined in the repo predate the agenda field. */
  const agenda = e.agenda || []
  const upcoming = isUpcoming(e)
  const invite = e.kind === 'roundtable'
  const next = !upcoming && nextInSeries(e)
  const coverage = MEDIA.filter((m) => e.coverage.includes(m.id))
  const related = relatedEvents(e)
  const tone = bannerTone(e)
  const { day, monthYear } = dateBlock(e.start, e.end)
  const [days, setDays] = useState(null)
  useEffect(() => {
    if (upcoming) setDays(daysUntil(e.start))
  }, [e.start, upcoming])

  return (
    <>
      {/* Banner: printed in the event's ticket colour, with the date as a giant stub */}
      <section aria-labelledby="ev-title" className={cx('relative isolate overflow-hidden', tone.band, tone.dark ? 'on-dark' : 'on-volt')}>
        <div className="wrap pb-14 pt-32 lg:pb-20 lg:pt-40">
          <Breadcrumbs crumbs={meta.crumbs} light={tone.dark || 'night'} />
          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className={cx('eyebrow', tone.dark ? 'text-volt' : 'text-night')}>{formatLabel(e)}{upcoming ? '' : ' · Past event'}</p>
              <h1 id="ev-title" className={cx('condensed mt-4 max-w-[18ch] text-5xl font-semibold sm:text-7xl', tone.dark ? 'text-white' : 'text-night')}>{e.title}</h1>
              <dl className={cx('mt-8 grid gap-3 sm:flex sm:flex-wrap sm:gap-x-10', tone.dark ? 'text-white/90' : 'text-night')}>
                <div className="flex items-center gap-2"><dt className="sr-only">Date</dt><CalendarDays className="size-5 shrink-0" aria-hidden="true" /><dd><time dateTime={e.start}>{weekday(e.start)}, {formatDate(e.start, e.end, { long: true })}</time></dd></div>
                {upcoming && <div className="flex items-center gap-2"><dt className="sr-only">Time</dt><Clock className="size-5 shrink-0" aria-hidden="true" /><dd>Timings to be announced</dd></div>}
                <div className="flex items-center gap-2"><dt className="sr-only">Venue</dt><MapPin className="size-5 shrink-0" aria-hidden="true" /><dd>{e.venue ? `${e.venue}, ${e.city}` : `${e.city} · venue to be announced`}</dd></div>
              </dl>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                {upcoming ? (
                  <Button variant={tone.dark ? 'light' : 'primary'} onClick={() => scrollToId('register')}>{invite ? 'Request an invitation' : 'Register now'}</Button>
                ) : next ? (
                  <Button variant={tone.dark ? 'light' : 'primary'} to={eventPath(next)}>See the next edition: {next.title}</Button>
                ) : (
                  <Button variant={tone.dark ? 'light' : 'primary'} to="/events">See upcoming events</Button>
                )}
                {e.site && <Button variant={tone.dark ? 'outline-light' : 'outline-night'} to={e.site} icon="external">Official event site</Button>}
                {days !== null && <p className={cx('eyebrow rounded-full px-3 py-1 tabular-nums', tone.dark ? 'bg-volt text-night' : 'bg-night text-volt')}>{days} days to go</p>}
              </div>
            </div>
            {/* Stub */}
            <div aria-hidden="true" className={cx('hidden border-l-2 border-dashed pl-10 lg:col-span-4 lg:block', tone.dark ? 'border-white/40 text-white' : 'border-night/40 text-night')}>
              <p className="eyebrow">{upcoming ? 'Admit one' : 'Held'} · {weekday(e.start)}</p>
              <p className="condensed mt-2 text-[9rem] font-semibold leading-none tracking-tight tabular-nums xl:text-[11rem]">{day}</p>
              <p className="eyebrow mt-2">{monthYear} · {e.city}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-8">
          {/* About */}
          <section aria-labelledby="about-ev" className="py-12 lg:py-16">
            {e.hero && (
              <figure className="mb-10">
                <img src={e.hero} alt={`${e.title} banner`} className="w-full rounded-xl bg-night object-cover" loading="eager" decoding="async" />
                {e.seriesArt && <figcaption className="mt-2 text-xs text-muted">{s.name} artwork. The banner for this edition is coming soon.</figcaption>}
              </figure>
            )}
            <Eyebrow>About the event</Eyebrow>
            <h2 id="about-ev" className="mt-3 text-3xl">{s.name}</h2>
            <p className="mt-4 text-lg text-muted prose-tp">{s.summary}</p>
            <p className="mt-4 flex items-start gap-2 text-ink"><Users className="mt-1 size-5 shrink-0 text-brand" aria-hidden="true" /><span><span className="font-medium">Who it’s for:</span> {e.audience || s.audience}.</span></p>
            {e.partners.length > 0 && invite && <p className="mt-2 text-ink"><span className="font-medium">Hosted with:</span> {e.partners.join(', ')}</p>}
          </section>

          {(e.highlights.length > 0 || e.video) && (
            <Block id="hl" title="Highlights">
              {e.video && <YouTube id={e.video.id} title={e.video.title} className="mb-6 rounded-xl" />}
              <ul className="grid gap-4 sm:grid-cols-2">
                {e.highlights.map((h) => (
                  <li key={h} className="reveal rounded-lg border-l-4 border-volt bg-surface p-5 text-ink">{h}</li>
                ))}
              </ul>
            </Block>
          )}

          <Block id="agenda" title="Agenda">
            {agenda.length > 0 ? (
              <ol className="border-t border-line">
                {agenda.map((row, i) => (
                  <li key={i} className="grid gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[8rem_1fr]">
                    <span className="eyebrow pt-1 text-muted tabular-nums">{row.time || '\u00a0'}</span>
                    <div className="min-w-0">
                      <p className="text-ink">{row.item}</p>
                      {row.detail && <p className="mt-1 text-sm text-muted">{row.detail}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            ) : upcoming ? (
              <>
                <p className="text-muted">The full agenda will be published closer to the date. Here is the indicative format for {s.name}:</p>
                <ol className="mt-6 divide-y divide-line border-y border-line">
                  {s.format.map((f, i) => (
                    <li key={f} className="flex gap-5 py-4">
                      <span className="eyebrow pt-1 text-brand tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                      <span className="text-ink">{f}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-4"><PlaceholderNote>Indicative format — replace with the published agenda and timings.</PlaceholderNote></div>
              </>
            ) : (
              <p className="text-muted">This event has taken place. {e.highlights.length ? 'See the highlights above.' : 'Highlights and the full programme can be added here.'}</p>
            )}
          </Block>

          {e.speakers.length > 0 ? (
            <Block id="speakers" title="Speakers">
              <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
                {e.speakers.map((sp) => (
                  <li key={sp.name}>
                    {/* A speaker added without a photo is normal. Without this
                        the img rendered with no src: a broken picture icon. */}
                    {sp.photo ? (
                      <img src={sp.photo} alt={sp.name} width="280" height="280" loading="lazy" decoding="async" className="aspect-square w-full rounded-xl bg-surface object-cover" />
                    ) : (
                      <div aria-hidden="true" className="condensed grid aspect-square w-full place-items-center rounded-xl border border-line bg-surface text-3xl font-semibold text-muted">
                        {initials(sp.name)}
                      </div>
                    )}
                    <p className="mt-3 text-sm font-medium text-ink">{sp.name}</p>
                    {sp.role && <p className="text-xs text-muted">{sp.role}</p>}
                  </li>
                ))}
              </ul>
              {e.site && <p className="mt-6 text-sm text-muted">Line-up as listed on the <a href={e.site} target="_blank" rel="noopener" className="font-medium text-brand underline-offset-4 hover:underline">event’s website</a>.</p>}
            </Block>
          ) : upcoming ? (
            <Block id="speakers" title="Speakers">
              <p className="text-muted">Speakers will be announced here{e.site ? ' and on the event’s website' : ''}.</p>
            </Block>
          ) : null}

          <Block id="partners" title="Partners">
            {/* Roundtables are invitation-only, which used to hide this block
                entirely. Partners still sponsor them, and their logos belong
                on the page. */}
            {e.partners.length > 0 ? (
              <ul className={cx('grid gap-px overflow-hidden rounded-xl border border-line bg-line', e.partners.length === 1 ? 'max-w-xs' : 'grid-cols-2', e.partners.length > 2 && 'sm:grid-cols-3')}>
                {e.partners.map((p, i) => (
                  <li key={p} className={cx('grid h-20 place-items-center px-4 text-center text-sm font-medium text-muted', logoFor(p, e) ? 'bg-white' : 'bg-raised', i === e.partners.length - 1 && lastCellSpan(e.partners.length))}>
                    {logoFor(p, e) ? <img src={logoFor(p, e)} alt={p} loading="lazy" decoding="async" className="max-h-10 w-auto max-w-[78%] object-contain" /> : p}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{upcoming ? 'Partnership opportunities are open for this event.' : 'Partner list to be added.'}</p>
            )}
            {upcoming && <Link to="/partners" className="mt-5 inline-block font-medium text-brand underline-offset-4 hover:underline">Become a partner →</Link>}
          </Block>

          {e.gallery.length > 0 && (
            <Block id="gallery" title="Highlights from the room">
              <p className="-mt-2 mb-5 text-sm text-muted">
                Photos from past Technophiles India events, as shown on{' '}
                {e.site ? <a href={e.site} target="_blank" rel="noopener noreferrer" className="text-brand underline-offset-4 hover:underline">{new URL(e.site).hostname.replace(/^www\./, '')}</a> : 'the event site'}.
              </p>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {e.gallery.slice(0, 7).map((src, i) => (
                  <li key={src} className={cx(i === 0 && 'col-span-2 row-span-2')}>
                    <Photo src={src} alt={`Technophiles India event photo ${i + 1}`} ratio="aspect-square" rounded="rounded-xl" />
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {coverage.length > 0 && (
            <Block id="coverage" title="In the news">
              <ul className="divide-y divide-line border-y border-line">
                {coverage.map((m) => (
                  <li key={m.id} className="py-5">
                    <p className="text-sm"><span className="eyebrow text-brand">{m.publication}</span><span className="text-muted"> · {m.date}</span></p>
                    <a href={m.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-start gap-1 text-lg font-medium text-ink hover:text-brand">
                      {m.headline} <ArrowUpRight className="mt-1.5 size-4 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>

        {/* Sticky registration */}
        <aside className="lg:col-span-4" aria-label={upcoming ? 'Registration' : 'Event status'}>
          <div className="lg:sticky lg:top-28 lg:py-16">
            {upcoming ? (
              <Pass
                id="register"
                className="scroll-mt-28"
                header={
                  <>
                    <div className="eyebrow flex items-center justify-between gap-3 text-muted">
                      <span>{invite ? 'Invitation request' : 'Delegate pass'}</span>
                      <span className="tabular-nums">{e.start.slice(0, 4)}</span>
                    </div>
                    <h2 className="mt-5 text-2xl">{invite ? 'Request an invitation' : `Register for ${e.title}`}</h2>
                    <p className="mt-2 text-sm text-muted">{weekday(e.start)}, {formatDate(e.start, e.end)} · {e.city}</p>
                    <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                      <span className="eyebrow text-muted">Save the date</span>
                      <a href={googleEventUrl(e)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand underline-offset-4 hover:underline">
                        Google Calendar <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                      <button type="button" onClick={() => downloadIcs([e], `${e.slug}.ics`, e.title)} className="inline-flex items-center gap-1 font-medium text-brand underline-offset-4 hover:underline">
                        Apple / Outlook (.ics)
                      </button>
                    </p>
                  </>
                }
              >
                <RegistrationForm event={e} id="detail" />
              </Pass>
            ) : (
              <div className="rounded-xl bg-surface p-6 sm:p-8">
                <Eyebrow>Past event</Eyebrow>
                <p className="mt-3 text-lg text-ink">This edition took place on {formatDate(e.start, e.end, { long: true })}.</p>
                {next ? (
                  <Button to={eventPath(next)} className="mt-6 w-full">Next: {next.title}</Button>
                ) : (
                  <Button to="/events" className="mt-6 w-full">See upcoming events</Button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="rel-title" className="section bg-surface">
          <div className="wrap">
            <h2 id="rel-title" className="text-4xl">You might also like</h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => <li key={r.slug}><EventCard event={r} /></li>)}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}

