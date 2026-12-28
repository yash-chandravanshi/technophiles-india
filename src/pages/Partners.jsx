import { asset } from '../data/media'
import { PARTNERS, PARTNER_GROUPS, SPONSORSHIP } from '../data/content'
import { upcomingEvents } from '../data/events'
import { formatDate } from '../lib/format'
import { PageHero, SectionHeader, Eyebrow, Button, Photo, PlaceholderNote } from '../components/ui'
import { EnquiryForm } from '../components/forms'
import { LogoGrid } from './Home'
import { TestimonialPlaceholder } from './WhatWeDo'
import { scrollToId } from '../lib/router'

export default function Partners({ meta }) {
  const events = upcomingEvents().filter((e) => e.kind === 'conference')
  return (
    <>
      <PageHero
        crumbs={meta.crumbs}
        eyebrow="Our partners"
        title="Building stronger connections through partnerships."
        intro="Partner with Technophiles India to meet the CIOs, CTOs, CISOs and engineering leaders shaping technology in India — on stage, at the table and on camera."
        aside={<Photo src={asset('/media/gallery/dine-with-devops-vii-delhi-2026/2.webp')} alt="Partner team with delegates at Dine with DevOps" label="Partner team with delegates at Dine with DevOps" tone="deep" ratio="aspect-[4/3]" priority />}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => scrollToId('enquire')}>Become a partner</Button>
          <Button to="/events" variant="outline" icon={null}>See the 2027 calendar</Button>
        </div>
      </PageHero>

      <section aria-labelledby="eco-title" className="section">
        <div className="wrap">
          <SectionHeader id="eco-title" eyebrow="Partner ecosystem" title="Brands that have hosted, sponsored and spoken with us" />
          <div className="mt-12"><LogoGrid partners={PARTNERS} /></div>
          <div className="mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {PARTNER_GROUPS.map((g) => (
              <div key={g.title} className="reveal">
                <h3 className="eyebrow font-sans text-brand">{g.title}</h3>
                <p className="mt-3 text-sm text-muted">{g.names.join(' · ')}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="spon-title" className="section bg-surface">
        <div className="wrap">
          <SectionHeader id="spon-title" eyebrow="Sponsorship opportunities" title="Ways to be part of the room" intro="Every partnership is tailored to the event and your goals. These are the formats partners choose most." />
          <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {SPONSORSHIP.map((s, i) => (
              <li key={s.title} className="reveal bg-surface p-8">
                <p className="font-display text-lg text-brand">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-3 text-2xl">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="collab-title" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>Collaboration opportunities</Eyebrow>
            <h2 id="collab-title" className="mt-3 text-3xl lg:text-4xl">Beyond a single event</h2>
            <p className="mt-4 text-lg text-muted">Build a year-long presence with India’s technology leaders across conferences, roundtables, bespoke experiences and Silicon Voices.</p>
          </div>
          <ul className="grid gap-6 lg:col-span-7">
            {[
              ['Series partnerships', 'Partner across every edition of a series — such as Dine with DevOps in Bengaluru and Delhi.'],
              ['Roundtable programmes', 'A run of closed-door roundtables across cities, each with a curated guest list.'],
              ['Co-created experiences', 'Bespoke retreats and evenings built around your customers and prospects.'],
            ].map(([t, d]) => (
              <li key={t} className="reveal border-l-2 border-brand pl-6">
                <h3 className="font-sans text-lg font-medium tracking-normal">{t}</h3>
                <p className="mt-1 text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Partner testimonial" className="pb-20 lg:pb-28">
        <div className="wrap"><TestimonialPlaceholder /></div>
      </section>

      <section id="enquire" aria-labelledby="pe-title" className="section bg-surface">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Partner enquiry</Eyebrow>
            <h2 id="pe-title" className="mt-3 text-3xl">Let’s find the right fit</h2>
            <p className="mt-4 text-muted">Tell us about your audience and goals. Our partnerships team will come back with options and availability.</p>
            <h3 className="mt-10 eyebrow font-sans text-muted">Next on the calendar</h3>
            <ul className="mt-3 grid gap-2 text-sm">
              {events.slice(0, 5).map((e) => (
                <li key={e.slug} className="flex justify-between gap-4 border-b border-line pb-2"><span className="text-ink">{e.title}</span><span className="shrink-0 text-muted">{formatDate(e.start, e.end)}</span></li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-paper p-6 sm:p-10 lg:col-span-8">
            <EnquiryForm type="partnership" id="partners-enquiry" />
          </div>
        </div>
      </section>
    </>
  )
}
