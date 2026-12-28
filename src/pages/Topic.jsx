import { TOPIC_PAGES } from '../data/content'
import { eventsByTopic, SERIES, TOPICS } from '../data/events'
import { isUpcoming } from '../lib/format'
import { topicFaqs } from '../seo'
import { Link } from '../lib/router'
import { PageHero, Faq, SectionHeader, Button } from '../components/ui'
import { EventGrid, EventRow } from '../components/events'

export default function Topic({ params, meta }) {
  const key = params.topic
  const t = TOPIC_PAGES[key]
  const events = eventsByTopic(key)
  const upcoming = events.filter(isUpcoming).sort((a, b) => a.start.localeCompare(b.start))
  const past = events.filter((e) => !isUpcoming(e)).sort((a, b) => b.start.localeCompare(a.start))
  const series = [...new Set(events.map((e) => e.series))].filter((s) => s !== 'roundtable').map((s) => SERIES[s])

  return (
    <>
      <PageHero crumbs={meta.crumbs} eyebrow={`${TOPICS[key].label} · ${upcoming.length} upcoming`} title={t.h1} intro={t.intro}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/events">All events</Button>
          <Button to="/partners" variant="outline" icon={null}>Sponsor an event</Button>
        </div>
      </PageHero>

      <section aria-labelledby="t-up" className="section">
        <div className="wrap">
          <SectionHeader id="t-up" eyebrow="Upcoming" title={`Upcoming ${TOPICS[key].label} events`} />
          <div className="mt-10">
            {upcoming.length ? (
              <EventGrid events={upcoming} headingLevel={3} />
            ) : (
              <div className="rounded-lg border border-line bg-surface p-10">
                <h3 className="text-2xl">New dates are on the way</h3>
                <p className="mt-2 text-muted">Tell us you’re interested and we’ll share dates as soon as they’re announced.</p>
                <Button to="/contact" className="mt-6">Get notified</Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {series.length > 0 && (
        <section aria-labelledby="t-series" className="section bg-surface">
          <div className="wrap">
            <SectionHeader id="t-series" eyebrow="Event series" title="The series behind these events" />
            <ul className="mt-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
              {series.map((s) => (
                <li key={s.name} className="reveal bg-surface p-8 md:odd:last:col-span-2">
                  <h3 className="text-2xl">{s.name}</h3>
                  <p className="mt-3 text-muted">{s.summary}</p>
                  <p className="mt-3 text-sm text-ink"><span className="font-medium">For:</span> {s.audience}</p>
                  {s.site && <Link to={s.site} className="mt-4 inline-block text-sm font-medium text-brand underline-offset-4 hover:underline">Official site ↗</Link>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section aria-labelledby="t-past" className="section">
          <div className="wrap">
            <SectionHeader id="t-past" eyebrow="Track record" title="Past editions" />
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {past.map((e) => <EventRow key={e.slug} event={e} />)}
            </ul>
          </div>
        </section>
      )}

      <Faq items={topicFaqs(key)} id="topic-faq" />
    </>
  )
}
