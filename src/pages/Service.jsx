import { SERVICES } from '../data/content'
import { getEvent, ROUNDTABLES, mergeRoundtables } from '../data/events'
import { formatDate } from '../lib/format'
import { Link } from '../lib/router'
import { PageHero, SectionHeader, Photo, Button, Eyebrow, Faq } from '../components/ui'
import { EventCard } from '../components/events'
import { EnquiryForm } from '../components/forms'
import { ProcessSteps } from './WhatWeDo'
import { useLiveContent } from '../lib/useLive'

const INTEREST = {
  'conferences-awards': 'Conference sponsorship',
  'cxo-roundtables': 'Hosting a CXO roundtable',
  'bespoke-experiences': 'Bespoke experience',
  'delegate-acquisition': 'Delegate acquisition',
  'audience-engagement': 'Audience & engagement solutions',
}

export default function Service({ params, meta }) {
  const s = SERVICES.find((x) => x.slug === params.slug)
  /*
   * Most service pages show two or three events chosen by hand. The CXO
   * Roundtables page is different: it is where someone goes to see what
   * roundtables exist, so it lists all of them, newest first, and anything
   * published in /admin appears here without this file being touched.
   */
  /* Roundtables published since the build appear here without one: the page
     renders what it was built with, then re-renders when Sanity answers. */
  const live = useLiveContent()
  const examples = s.showRoundtables
    ? mergeRoundtables(live.roundtables)
    : s.examples.map(getEvent).filter(Boolean)
  const others = SERVICES.filter((x) => x.slug !== s.slug)
  return (
    <>
      <PageHero
        crumbs={meta.crumbs}
        eyebrow="What we do"
        title={s.title}
        intro={s.short}
        aside={<Photo src={s.image} alt={s.title} label={s.photo} tone="deep" ratio="aspect-[4/3]" priority />}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/contact">Enquire about {s.title.toLowerCase()}</Button>
        </div>
      </PageHero>

      <section aria-labelledby="inc-title" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>Overview</Eyebrow>
            <p className="mt-4 font-display text-2xl text-ink lg:text-3xl">{s.intro}</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h2 id="inc-title" className="text-2xl">What’s included</h2>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {s.included.map((x, i) => (
                <li key={x} className="reveal flex gap-5 py-4">
                  <span className="font-display text-lg text-brand">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-ink">{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {s.showRoundtables && (
        <section aria-labelledby="rt-title" className="section bg-surface">
          <div className="wrap">
            <SectionHeader id="rt-title" eyebrow="Track record" title="Recent roundtables" intro="A selection of closed-door conversations we have hosted with technology partners." />
            <div className="reveal mt-10 overflow-x-auto rounded-xl border border-line bg-raised">
              <table className="w-full min-w-[40rem] text-left">
                <caption className="sr-only">Recent CXO roundtables</caption>
                <thead className="border-b border-line text-sm text-muted">
                  <tr><th scope="col" className="px-5 py-3 font-medium">Date</th><th scope="col" className="px-5 py-3 font-medium">Roundtable</th><th scope="col" className="px-5 py-3 font-medium">Host partner</th><th scope="col" className="px-5 py-3 font-medium">City</th></tr>
                </thead>
                <tbody className="divide-y divide-line text-sm">
                  {ROUNDTABLES.map((r) => (
                    <tr key={r.title + r.date}>
                      <td className="whitespace-nowrap px-5 py-4 text-muted">{formatDate(r.date)}</td>
                      <td className="px-5 py-4 text-base text-ink">{r.title}</td>
                      <td className="px-5 py-4 text-ink">{r.partner}</td>
                      <td className="px-5 py-4 text-muted">{[r.venue, r.city].filter(Boolean).join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {(examples.length > 0 || s.caseNotes) && (
        <section aria-labelledby="ex-title" className="section">
          <div className="wrap">
            <SectionHeader
              id="ex-title"
              eyebrow={s.showRoundtables ? 'Roundtables' : 'Examples'}
              title={s.showRoundtables ? 'Every roundtable' : examples.length ? 'Where you’ll find it' : 'Recent experiences'}
              intro={s.showRoundtables ? 'Upcoming first. Open any of them for the full brief, the speakers and how to request an invitation.' : undefined}
            />
            {examples.length > 0 && (
              <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {examples.map((e) => <li key={e.slug}><EventCard event={e} /></li>)}
              </ul>
            )}
            {s.caseNotes && (
              <ul className="mt-12 grid gap-6 md:grid-cols-2">
                {s.caseNotes.map((c) => (
                  <li key={c.title} className="reveal">
                    <Photo label={c.title} tone="warm" ratio="aspect-[16/9]" />
                    <h3 className="mt-4 text-2xl">{c.title}</h3>
                    <p className="mt-1 text-sm text-muted">{c.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section aria-labelledby="proc-title" className="section border-t border-line">
        <div className="wrap">
          <SectionHeader id="proc-title" eyebrow="Process" title="How it works" />
          <ProcessSteps />
        </div>
      </section>

      <Faq items={s.faq} id="svc-faq" />

      <section aria-labelledby="enq-title" className="section bg-surface">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Enquire</Eyebrow>
            <h2 id="enq-title" className="mt-3 text-3xl">Tell us what you have in mind</h2>
            <p className="mt-4 text-muted">Share your audience and goals, and we’ll suggest the right format.</p>
            <h3 className="mt-10 eyebrow font-sans text-muted">Other services</h3>
            <ul className="mt-3 grid gap-2">
              {others.map((o) => <li key={o.slug}><Link to={`/what-we-do/${o.slug}`} className="text-brand underline-offset-4 hover:underline">{o.title}</Link></li>)}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-paper p-6 sm:p-10 lg:col-span-8">
            <EnquiryForm type="partnership" defaultInterest={INTEREST[s.slug]} id={`svc-${s.slug}`} />
          </div>
        </div>
      </section>
    </>
  )
}
