import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Users } from 'lucide-react'
import { STATS } from '../data/site'
import { SERVICES, FORMATS, INDUSTRIES, PARTNERS, MEDIA, PUBLICATIONS, EPISODES } from '../data/content'
import { featuredEvent, upcomingEvents, getEvent, SERIES, TOPICS, eventTopics } from '../data/events'
import { formatDate, daysUntil, dateBlock, weekday } from '../lib/format'
import { Link } from '../lib/router'
import { Button, TextLink, Eyebrow, SectionHeader, Photo, PlaceholderNote, cx } from '../components/ui'
import { EventCard, Pass, TicketKey, photoBrief } from '../components/events'
import { HeroVideo, YouTube, WatchLink } from '../components/media'
import { RegistrationForm } from '../components/forms'
import { AntTrails } from '../components/trails'
import { ArticleThumb } from '../components/press'


export default function Home() {
  const featured = featuredEvent()
  return (
    <>
      <Hero event={featured} />
      <Stats />
      <WhatWeDo />
      <UpcomingEvents featured={featured} />
      <Experiences />
      <SiliconVoicesBand />
      <PartnersBand />
      <Industries />
      <Impact />
      <Press />
      <FinalCta />
    </>
  )
}

/* 1 ---------- Hero: the headline, a delegate pass to register, and the stage screen ---------- */
function Hero({ event }) {
  return (
    <>
      <section id="hero" aria-labelledby="hero-title" className="on-dark relative isolate overflow-hidden bg-cobalt text-white">
        {/* Every connection leaves a trail: ants walk the trails as the page scrolls */}
        <AntTrails className="pointer-events-none absolute inset-0 -z-10" />
        <div className="wrap grid gap-14 pb-12 pt-28 lg:grid-cols-12 lg:gap-8 lg:pb-16 lg:pt-36">
          <div className="lg:col-span-7 lg:pt-4">
            <Eyebrow light>India’s technology leadership community</Eyebrow>
            <h1 id="hero-title" className="condensed mt-8 text-6xl text-white sm:text-7xl xl:text-[7.5rem]">
              Technology moves business forward. <span className="mark">People move technology.</span>
            </h1>
            <p className="mt-8 max-w-[46ch] text-lg text-white">
              We bring India’s technology leaders together through exceptional events, conversations and partnerships.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button to="/events" variant="light">Explore our events</Button>
              <Button to="/partners" variant="outline-light" icon={null}>Partner with us</Button>
            </div>
          </div>
          <div className="lg:col-span-5 lg:pt-10">
            <DelegatePass event={event} />
          </div>
        </div>
      </section>
      {/* Stage screen: the event reel, half on cobalt, half on paper */}
      <div className="stage-split">
        <div className="wrap">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl sm:aspect-video lg:aspect-[21/9]">
            <HeroVideo />
          </div>
        </div>
      </div>
    </>
  )
}

/** The registration card, printed as a lanyard pass hanging from the navigation bar. */
function DelegatePass({ event }) {
  const [days, setDays] = useState(null)
  useEffect(() => setDays(daysUntil(event.start)), [event.start])
  const topic = TOPICS[eventTopics(event)[0]]?.label
  return (
    <div className="relative mx-auto max-w-[26rem] lg:mr-0">
      {/* Lanyard: printed strap down to a clip through the pass slot */}
      <div aria-hidden="true" className="strap absolute bottom-[calc(100%-1.25rem)] left-1/2 hidden h-28 w-8 -translate-x-1/2 items-center justify-center lg:flex">
        Technophiles India · Technophiles India · Technophiles India
      </div>
      <div aria-hidden="true" className="absolute left-1/2 top-0 z-20 h-6 w-11 -translate-x-1/2 -translate-y-1/3 rounded-md bg-white/85 ring-1 ring-night/20" />
      <Pass
        as="aside"
        aria-labelledby="hero-event"
        behind="bg-cobalt"
        className="pass-swing"
        header={
          <>
            <div className="eyebrow flex items-center justify-between gap-3 text-muted">
              <span>Delegate pass</span>
              <span className="tabular-nums">{event.start.slice(0, 4)}</span>
            </div>
            <p className="eyebrow mt-6 text-brand">Next flagship · {topic}</p>
            <h2 id="hero-event" className="mt-2 text-3xl">
              <Link to={`/events/${event.slug}`} className="hover:text-brand">{event.title}</Link>
            </h2>
            <dl className="mt-4 grid gap-1.5 text-sm text-muted">
              <div className="flex items-center gap-2"><dt className="sr-only">Date</dt><CalendarDays className="size-4 text-brand" aria-hidden="true" /><dd>{weekday(event.start)}, {formatDate(event.start, event.end, { long: true })}</dd></div>
              <div className="flex items-center gap-2"><dt className="sr-only">Location</dt><MapPin className="size-4 text-brand" aria-hidden="true" /><dd>{event.venue ? `${event.venue}, ` : ''}{event.city}{!event.venue && ' · venue to be announced'}</dd></div>
            </dl>
            {days !== null && (
              <p className="eyebrow mt-5 inline-flex rounded-full bg-volt px-3 py-1 text-night tabular-nums" aria-live="polite">{days} days to go</p>
            )}
          </>
        }
      >
        <RegistrationForm event={event} compact id="hero" />
      </Pass>
    </div>
  )
}

/* 2 ---------- By the numbers ---------- */
function Stats() {
  return (
    <section id="numbers" aria-labelledby="numbers-title" className="bg-paper pb-20 pt-16 lg:pb-28 lg:pt-24">
      <div className="wrap">
        <Eyebrow>By the numbers</Eyebrow>
        <h2 id="numbers-title" className="sr-only">Technophiles India in numbers</h2>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-12 border-t-2 border-ink pt-10 sm:grid-cols-3 lg:grid-cols-5">
          {STATS.map((s) => (
            <div key={s.label} className="reveal flex flex-col">
              <dt className="eyebrow order-2 mt-4 text-ink">{s.label}</dt>
              <dd className="condensed order-1 text-6xl font-semibold leading-none tracking-tight text-ink sm:text-7xl">
                {s.value}<span className="text-cobalt dark:text-brand">{s.suffix}</span>
              </dd>
              <dd className="order-3 mt-1 text-sm text-muted">{s.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* 3 ---------- What we do: staggered session cards ---------- */
function WhatWeDo() {
  const cards = SERVICES.slice(0, 4)
  const tones = ['deep', 'warm', 'ink', 'warm']
  return (
    <section id="what-we-do" aria-labelledby="wwd-title" className="section pt-0 lg:pt-0">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="reveal lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>What we do</Eyebrow>
            <h2 id="wwd-title" className="mt-5 text-4xl lg:text-5xl">Where technology leaders connect</h2>
            <p className="mt-5 text-lg text-muted">
              Conferences, closed-door roundtables and private experiences — each designed around the conversations India’s CIOs, CTOs and CISOs actually want to have.
            </p>
            <TextLink to="/what-we-do" className="mt-6">See everything we do</TextLink>
          </div>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 sm:[&>li:nth-child(even)]:mt-16 lg:col-span-8">
          {cards.map((s, i) => (
            <li key={s.slug}>
              <article className="group reveal relative flex h-full flex-col">
                <Photo src={s.image} alt={s.title} label={s.photo} tone={tones[i]} ratio="aspect-[5/4]" rounded="rounded-xl" />
                <div className="flex flex-1 flex-col pt-5">
                  <p className="eyebrow text-brand">Session 0{i + 1}</p>
                  <h3 className="mt-2 text-3xl">
                    <Link to={`/what-we-do/${s.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">{s.title}</Link>
                  </h3>
                  <p className="mt-3 text-muted">{s.short}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-brand">
                    Explore more <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* 4 ---------- Upcoming: the flagship as a wide ticket, then the next four ---------- */
function UpcomingEvents({ featured }) {
  const rest = upcomingEvents().filter((e) => e.slug !== featured.slug && e.kind === 'conference').slice(0, 4)
  const s = SERIES[featured.series]
  const { day, monthYear } = dateBlock(featured.start, featured.end)
  return (
    <section id="upcoming" aria-labelledby="upcoming-title" className="section bg-surface">
      <div className="wrap">
        <SectionHeader
          id="upcoming-title"
          eyebrow="Upcoming events"
          title="Experiences worth being part of"
          action={<TextLink to="/event-calendar-2027">View the full 2027 calendar</TextLink>}
        />

        <article className="reveal lift mt-12">
          <div className="ticket-feature relative grid overflow-hidden rounded-xl bg-raised lg:grid-cols-[38%_1fr]">
            <div className="on-dark flex h-60 flex-col justify-between bg-cobalt p-6 text-white sm:p-8 lg:h-auto lg:min-h-[26rem] lg:p-10">
              <p className="eyebrow flex items-center justify-between gap-3">
                <span>Flagship · {TOPICS[eventTopics(featured)[0]]?.label}</span>
                <span>{weekday(featured.start)}</span>
              </p>
              <p>
                <span className="condensed block text-[6.5rem] font-semibold leading-none tracking-tight lg:text-[10rem]">{day}</span>
                <span className="eyebrow mt-2 block">{monthYear} · {featured.city}</span>
              </p>
            </div>
            <span className="perf text-ink lg:hidden" aria-hidden="true" />
            <span className="perf-v hidden text-ink lg:block" aria-hidden="true" />
            <div className="flex flex-col p-6 sm:p-10 lg:pl-14">
              <p className="eyebrow text-muted">{s.name}</p>
              <h3 className="mt-2 text-4xl">{featured.title}</h3>
              <dl className="mt-5 grid gap-2 text-sm text-muted">
                <div className="flex items-center gap-2"><dt className="sr-only">Date</dt><CalendarDays className="size-4 text-brand" aria-hidden="true" /><dd>{formatDate(featured.start, featured.end, { long: true })}</dd></div>
                <div className="flex items-center gap-2"><dt className="sr-only">Venue</dt><MapPin className="size-4 text-brand" aria-hidden="true" /><dd>{featured.venue ? `${featured.venue}, ${featured.city}` : `${featured.city} · venue to be announced`}</dd></div>
                <div className="flex items-start gap-2"><dt className="sr-only">Audience</dt><Users className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" /><dd>For {s.audience}</dd></div>
              </dl>
              <p className="mt-5 max-w-[56ch] text-muted">{s.summary}</p>
              <div className="mt-auto flex flex-wrap gap-3 pt-8">
                <Button to={`/events/${featured.slug}`}>Register now</Button>
                <Button to={`/events/${featured.slug}`} variant="outline" icon={null}>Event details</Button>
              </div>
            </div>
          </div>
        </article>

        <h3 className="sr-only">More upcoming events</h3>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {rest.map((e) => (
            <li key={e.slug}><EventCard event={e} headingLevel={4} /></li>
          ))}
        </ul>
        <TicketKey className="mt-8" />
      </div>
    </section>
  )
}

/** Legend for ticket colours (shared with the events pages). */

/* 5 ---------- Event formats: a typographic index; the photo peeks in on hover or focus ---------- */
function Experiences() {
  return (
    <section id="formats" aria-labelledby="formats-title" className="section">
      <div className="wrap">
        <SectionHeader
          id="formats-title"
          eyebrow="Our event experiences"
          title="Six ways leaders meet"
          intro="From sundown keynotes to closed-door roundtables, every format has a different energy — and the same promise: the right people, in the right room."
        />
        <ol className="mt-12 border-t-2 border-ink">
          {FORMATS.map((x, i) => (
            <li key={x.name} className="group relative border-b border-line">
              <Link to={x.to} className="grid grid-cols-[3rem_1fr_auto] items-center gap-x-4 gap-y-2 py-6 lg:grid-cols-[4rem_1fr_16rem_2rem] lg:gap-x-8 lg:py-8">
                <span className="eyebrow text-muted tabular-nums">0{i + 1}</span>
                {/* At 320px a 39px "Roundtables" sets a min-content floor the
                    1fr track cannot go under, which pushed the arrow off the
                    page. One step down below 375px, and min-w-0 so the track
                    is free to shrink if a longer format name is ever added. */}
                <span className="min-w-0 break-words font-display text-2xl font-semibold tracking-tight text-ink transition-colors duration-150 group-hover:text-brand min-[375px]:text-3xl sm:text-4xl lg:text-5xl">{x.name}</span>
                <ArrowUpRight className="size-6 shrink-0 text-muted transition-colors duration-150 group-hover:text-brand lg:order-last" aria-hidden="true" />
                <span className="col-start-2 col-end-4 min-w-0 text-sm text-muted lg:col-auto">{x.line}</span>
              </Link>
              <div aria-hidden="true" className="pointer-events-none absolute right-[22rem] top-1/2 z-10 hidden w-52 -translate-y-1/2 rotate-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 xl:block">
                <Photo src={x.image} label={x.photo} tone={x.tone} ratio="aspect-[4/5]" rounded="rounded-lg" className="shadow-card" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* 6 ---------- Silicon Voices: the afternoon fireside ---------- */
function SiliconVoicesBand() {
  const [feature, ...rest] = EPISODES
  return (
    <section id="silicon-voices" aria-labelledby="sv-title" className="section on-dark bg-night text-white">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="reveal min-w-0 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3">
              <Eyebrow light>Silicon Voices · The podcast</Eyebrow>
              <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-volt/60 px-2.5 py-1 text-volt">
                <span className="size-2 rounded-full bg-volt" aria-hidden="true" />On air
              </span>
            </div>
            <h2 id="sv-title" className="mt-6 text-3xl text-white sm:text-5xl lg:text-6xl">Conversations that inspire the next generation.</h2>
            <p className="mt-6 max-w-[48ch] text-lg text-white/85">
              Real conversations with India’s technology leaders on innovation, leadership, technology and what’s next.
            </p>
            <div className="mt-8 border-l-2 border-volt pl-5">
              <p className="eyebrow text-white/75">Featured episode</p>
              <p className="mt-2 font-display text-2xl text-white">{feature.title}</p>
              <p className="mt-1 text-sm text-white/80">{feature.guest}{feature.role ? ` · ${feature.role}` : ''}</p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to={`https://www.youtube.com/watch?v=${feature.id}`} variant="light" icon="external">Watch on YouTube</Button>
              <Button to="/silicon-voices" variant="outline-light">Explore all episodes</Button>
            </div>
          </div>
          <div className="reveal min-w-0 lg:col-span-7">
            <YouTube id={feature.id} title={[feature.title, feature.guest].filter(Boolean).join(' — ')} poster={feature.thumb} />
          </div>
        </div>

        <h3 className="eyebrow mt-16 text-volt">Latest episodes</h3>
        <ol className="mt-4 grid border-t border-white/20 md:grid-cols-2 md:gap-x-10">
          {rest.slice(0, 6).map((ep, i) => (
            <li key={ep.id} className="group relative grid grid-cols-[2.5rem_1fr_auto] items-start gap-3 border-b border-white/15 py-5">
              <span className="eyebrow pt-1.5 text-white/60 tabular-nums">{String(i + 2).padStart(2, '0')}</span>
              <span>
                <a href={`https://www.youtube.com/watch?v=${ep.id}`} target="_blank" rel="noopener noreferrer" className="font-display text-xl font-medium text-white underline-offset-4 after:absolute after:inset-0 group-hover:underline group-hover:decoration-volt">
                  {ep.title}
                </a>
                {(ep.guest || ep.role) && <span className="mt-1 block text-sm text-white/75">{[ep.guest, ep.role].filter(Boolean).join(' · ')}</span>}
              </span>
              <ArrowUpRight className="mt-1 size-5 text-white/60 group-hover:text-volt" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* 7 ---------- Partners ---------- */
export function LogoGrid({ partners, columns = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' }) {
  return (
    <ul className={cx('grid gap-px overflow-hidden rounded-xl border border-line bg-line', columns)}>
      {partners.map((p) => (
        <li key={p.name} className={cx('grid h-24 place-items-center px-3 text-center sm:h-28', p.logo ? 'bg-white' : 'bg-raised')}>
          {p.logo ? (
            <img src={p.logo} alt={p.name} className="max-h-12 w-auto max-w-[78%] object-contain" loading="lazy" decoding="async" />
          ) : (
            <span className="font-display text-lg font-medium tracking-tight text-muted">{p.name}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

function PartnersBand() {
  return (
    <section id="partners" aria-labelledby="partners-title" className="section">
      <div className="wrap">
        <SectionHeader
          id="partners-title"
          eyebrow="Our partners"
          title="Building stronger connections through partnerships"
          intro="Technology brands that have hosted, sponsored or spoken at Technophiles events."
          action={<Button to="/partners">Become a partner</Button>}
        />
        <div className="reveal mt-12">
          <LogoGrid partners={PARTNERS.filter((p) => p.logo).slice(0, 24)} />
        </div>
      </div>
    </section>
  )
}

/* 8 ---------- Industries: one long typographic line, like the credits on a speaker wall ---------- */
function Industries() {
  return (
    <section id="industries" aria-labelledby="ind-title" className="section bg-surface">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Industries we connect</Eyebrow>
            <h2 id="ind-title" className="mt-5 text-4xl lg:text-5xl">Who’s in the room</h2>
          </div>
          <p className="text-lg text-muted lg:col-span-5">Our community spans the industries where technology decisions matter most.</p>
        </div>
        <ul className="reveal mt-12 border-t-2 border-ink pt-10 font-display text-3xl font-semibold leading-[1.2] tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {INDUSTRIES.map((x, i) => (
            <li key={x.name} className="inline">
              <span className={cx('lg:whitespace-nowrap', i % 2 && 'text-muted')}>{x.name}</span>
              {i < INDUSTRIES.length - 1 && <span aria-hidden="true" className="mx-[0.3em] text-cobalt dark:text-brand">/</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* 9 ---------- Highlights / past events ---------- */
function Impact() {
  const lead = getEvent('sundowner-with-devops-ii-2026')
  const others = ['india-gcc-connect-ii-2026', 'dine-with-alphasec-ii-2025', 'dine-with-devops-iii-bengaluru-2025'].map(getEvent)
  return (
    <section id="highlights" aria-labelledby="impact-title" className="section">
      <div className="wrap">
        <SectionHeader id="impact-title" eyebrow="Our impact" title="Moments that moved the conversation" action={<TextLink to="/events/past">See all past events</TextLink>} />

        <article className="group reveal relative mt-12 overflow-hidden rounded-xl">
          <Photo src={lead.gallery[0] || lead.hero} alt={`${lead.title}, Mumbai`} labelTop label="Sundowner with DevOps II — the terrace at sunset" tone="deep" ratio="aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]" rounded="rounded-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/25 to-transparent" aria-hidden="true" />
          <div className="on-dark absolute inset-x-0 bottom-0 grid gap-6 p-6 text-white sm:p-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-volt">{formatDate(lead.start)} · {lead.venue}, {lead.city}</p>
              <h3 className="mt-3 text-4xl text-white lg:text-5xl">
                <Link to={`/events/${lead.slug}`} className="decoration-volt underline-offset-8 hover:underline">{lead.title}</Link>
              </h3>
              <p className="mt-3 max-w-[56ch] text-white/90">An open-air, silent-conference evening in Mumbai, covered by The Economic Times.</p>
            </div>
            <ul className="hidden gap-2 text-sm text-white/90 sm:grid lg:col-span-5">
              {lead.highlights.slice(0, 3).map((h) => (
                <li key={h} className="border-l-2 border-volt pl-3">{h}</li>
              ))}
            </ul>
          </div>
        </article>

        <ul className="mt-6 grid gap-6 md:grid-cols-3">
          {others.map((e) => (
            <li key={e.slug}>
              <article className="group reveal relative">
                <Photo src={e.gallery[0] || e.image} alt={e.title} label={photoBrief(e)} tone="warm" ratio="aspect-[4/3]" rounded="rounded-xl" />
                <p className="eyebrow mt-4 text-muted">{formatDate(e.start)} · {e.city}</p>
                <h3 className="mt-1 font-display text-xl font-medium tracking-tight">
                  <Link to={`/events/${e.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">{e.title}</Link>
                </h3>
                {e.highlights[0] && <p className="mt-1 text-sm text-muted">{e.highlights[0]}</p>}
              </article>
            </li>
          ))}
        </ul>

        <div className="reveal mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Button to={`/events/${lead.slug}`} variant="outline" icon="arrow">View event gallery</Button>
          {lead.video && <WatchLink id={lead.video.id}>Watch the event highlights</WatchLink>}
        </div>
      </div>
    </section>
  )
}

/* 10 ---------- In the news ---------- */
function Press() {
  const [lead, ...rest] = MEDIA
  return (
    <section id="press" aria-labelledby="press-title" className="section border-t border-line bg-paper">
      <div className="wrap">
        <SectionHeader id="press-title" eyebrow="In the news" title="Recognised by the industry. Trusted by leaders." action={<TextLink to="/insights">All coverage</TextLink>} />

        <div className="reveal mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-line py-6">
          <p className="eyebrow text-muted">As featured in</p>
          <ul className="contents">
            {PUBLICATIONS.map((p) => (
              <li key={p} className="font-display text-lg font-medium tracking-tight text-ink/75">{p}</li>
            ))}
          </ul>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <article className="group reveal relative lg:col-span-7">
            <ArticleThumb m={lead} />
            <p className="eyebrow mt-6 flex flex-wrap items-center gap-3">
              <span className="rounded-sm bg-cobalt px-1.5 py-0.5 text-white">{lead.publication}</span>
              <span className="text-muted">{lead.date}</span>
            </p>
            <h3 className="mt-3 text-2xl lg:text-3xl">
              <a href={lead.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 group-hover:text-brand">{lead.headline}</a>
            </h3>
            <p className="mt-3 text-muted">{lead.summary}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 font-medium text-brand">Read on The Economic Times <ArrowUpRight className="size-4" aria-hidden="true" /></span>
          </article>
          <ul className="divide-y divide-line border-y border-line lg:col-span-5 lg:self-start">
            {rest.map((m) => (
              <li key={m.id} className="group relative grid grid-cols-[7.5rem_1fr] gap-4 py-5 sm:grid-cols-[9rem_1fr]">
                <ArticleThumb m={m} size="sm" />
                <div>
                  <p className="eyebrow"><span className="text-brand">{m.publication}</span><span className="text-muted"> · {m.date}</span></p>
                  <h3 className="mt-1.5 font-sans text-base font-medium tracking-normal text-ink">
                    <a href={m.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 group-hover:text-brand">{m.headline}</a>
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm text-brand">Read article <ArrowUpRight className="size-3.5" aria-hidden="true" /></span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* 11 ---------- Sundowner: the invitation (closes every main page) ---------- */
export function FinalCta() {
  return (
    <section id="collaborate" aria-labelledby="cta-title" className="on-dark relative overflow-hidden bg-cobalt text-white">
      <div className="wrap py-20 lg:py-32">
        <Eyebrow light>Sundowner · Let’s work together</Eyebrow>
        <h2 id="cta-title" className="condensed reveal mt-8 text-5xl text-white sm:text-7xl xl:text-[7rem]">
          Let’s create meaningful connections.
        </h2>
        <div className="mt-10 grid gap-8 border-t border-white/30 pt-8 lg:grid-cols-12 lg:items-end">
          <p className="max-w-[58ch] text-lg text-white lg:col-span-7">
            Whether you’re looking to reach technology decision-makers, host an exclusive event or build meaningful industry partnerships, we’d love to collaborate.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <Button to="/partners" variant="light">Let’s collaborate</Button>
            <Button to="/contact" variant="outline-light" icon={null}>Contact us</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
