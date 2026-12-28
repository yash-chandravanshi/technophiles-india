import { ArrowRight } from 'lucide-react'
import { SERVICES, PROCESS, PRINCIPLES } from '../data/content'
import { getEvent } from '../data/events'
import { Link } from '../lib/router'
import { PageHero, SectionHeader, Photo, Button, Eyebrow, PlaceholderNote, cx } from '../components/ui'
import { EventCard } from '../components/events'
import { FinalCta } from './Home'

export function ProcessSteps({ tone = 'light' }) {
  return (
    <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
      {PROCESS.map((p, i) => (
        <li key={p.title} className={cx('reveal p-6 sm:max-lg:odd:last:col-span-2 lg:p-8', tone === 'cream' ? 'bg-surface' : 'bg-paper')}>
          <p className="font-display text-3xl text-brand">{String(i + 1).padStart(2, '0')}</p>
          <h3 className="mt-4 font-sans text-lg font-medium tracking-normal">{p.title}</h3>
          <p className="mt-2 text-sm text-muted">{p.text}</p>
        </li>
      ))}
    </ol>
  )
}

export function TestimonialPlaceholder() {
  return (
    <figure className="reveal rounded-lg border border-dashed border-brand/40 bg-paper p-8 lg:p-12">
      <blockquote className="font-display text-2xl text-ink/50 lg:text-3xl">
        Add a verified testimonial from a partner or attendee here — one or two sentences on what the event made possible.
      </blockquote>
      <figcaption className="mt-6 text-sm text-muted">Name · Title · Company</figcaption>
      <div className="mt-6"><PlaceholderNote>Testimonial to be supplied — never invent quotes.</PlaceholderNote></div>
    </figure>
  )
}

export default function WhatWeDo({ meta }) {
  const examples = ['sundowner-with-devops-ii-2026', 'india-gcc-connect-ii-2026', 'dine-with-alphasec-ii-2025'].map(getEvent)
  return (
    <>
      <PageHero
        crumbs={meta.crumbs}
        eyebrow="What we do"
        title="Rooms where technology decisions get made."
        intro="Five ways we help brands reach — and leaders meet — India’s technology decision-makers."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/contact">Start a conversation</Button>
          <Button to="/events" variant="outline" icon={null}>See upcoming events</Button>
        </div>
      </PageHero>

      <section aria-label="Our services" className="section">
        <div className="wrap grid gap-16 lg:gap-24">
          {SERVICES.map((s, i) => (
            <article key={s.slug} id={s.slug} className="reveal grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-16">
              <Photo src={s.image} alt={s.title} label={s.photo} tone={['deep', 'warm', 'ink'][i % 3]} ratio="aspect-[4/3]" className={cx('lg:col-span-6', i % 2 === 1 && 'lg:order-2')} />
              <div className="lg:col-span-6">
                <p className="font-display text-lg text-brand">0{i + 1}</p>
                <h2 className="mt-2 text-3xl lg:text-4xl">{s.title}</h2>
                <p className="mt-4 text-lg text-muted">{s.intro}</p>
                <ul className="mt-6 grid gap-2">
                  {s.included.slice(0, 3).map((x) => (
                    <li key={x} className="flex gap-3 text-ink"><span className="mt-2.5 h-px w-4 shrink-0 bg-cobalt" aria-hidden="true" />{x}</li>
                  ))}
                </ul>
                <Link to={`/what-we-do/${s.slug}`} className="mt-8 inline-flex items-center gap-1.5 font-medium text-brand underline-offset-4 hover:underline">
                  Explore {s.title} <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="approach-title" className="section bg-surface">
        <div className="wrap">
          <SectionHeader id="approach-title" eyebrow="Our approach" title="Curated, hosted, followed through" />
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className="reveal border-t-2 border-brand pt-6">
                <h3 className="text-2xl">{p.title}</h3>
                <p className="mt-3 text-muted">{p.text}</p>
              </li>
            ))}
          </ul>
          <h2 className="mt-20 text-3xl">How we execute</h2>
          <ProcessSteps tone="cream" />
        </div>
      </section>

      <section aria-labelledby="examples-title" className="section">
        <div className="wrap">
          <SectionHeader id="examples-title" eyebrow="In practice" title="Recent events we’ve produced" />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {examples.map((e) => <li key={e.slug}><EventCard event={e} /></li>)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="voices-title" className="section border-t border-line">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Client testimonials</Eyebrow>
            <h2 id="voices-title" className="mt-3 text-3xl">What partners say</h2>
          </div>
          <div className="lg:col-span-8"><TestimonialPlaceholder /></div>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
