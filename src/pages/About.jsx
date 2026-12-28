import { asset } from '../data/media'
import { SITE, STATS } from '../data/site'
import { TEAM, MILESTONES, PARTNERS, PRINCIPLES } from '../data/content'
import { PageHero, Eyebrow, SectionHeader, Photo, Button, PlaceholderNote, Icon } from '../components/ui'
import { LogoGrid, FinalCta } from './Home'

export default function About({ meta }) {
  return (
    <>
      <PageHero
        crumbs={meta.crumbs}
        eyebrow="About us"
        title="We bring India’s technology leaders together."
        intro="Technophiles India curates conferences, awards and closed-door gatherings where decision-makers discuss — and shape — the future of technology."
        aside={<Photo src={asset('/media/gallery/dine-with-devops-vii-delhi-2026/4.webp')} alt="The Technophiles India community at Dine with DevOps" label="The Technophiles India community at Dine with DevOps" tone="deep" ratio="aspect-[4/3]" priority />}
      />

      {/* Story */}
      <section aria-labelledby="story-title" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Our story</Eyebrow>
            <h2 id="story-title" className="mt-3 text-3xl lg:text-4xl">Technology’s purpose comes from people.</h2>
          </div>
          <div className="prose-tp text-lg text-muted lg:col-span-7 lg:col-start-6">
            <p>
              Technology leaders don’t need another crowded expo. They need meaningful exchanges, trusted networks and insights they can act on — with the people facing the same decisions.
            </p>
            <p>
              That’s what we build. What began with Dine with DevOps in Bengaluru has grown into a national calendar: The CIO Collective, Dine with AlphaSec, AppSec Live, India AI Day, India GCC Connect and Sundowner with DevOps, alongside partner-hosted CXO roundtables in every major tech city.
            </p>
            <p>
              Each one is designed so leaders can connect, collaborate and co-create — and so the brands that partner with us become part of the conversation, not just the backdrop.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & mission */}
      <section aria-label="Vision and mission" className="bg-surface">
        <div className="wrap grid gap-px py-0 md:grid-cols-2">
          <div className="reveal py-16 md:pr-12 lg:py-20">
            <Eyebrow>Vision</Eyebrow>
            <p className="mt-4 font-display text-3xl text-ink">{SITE.vision}</p>
          </div>
          <div className="reveal border-t border-line py-16 md:border-l md:border-t-0 md:pl-12 lg:py-20">
            <Eyebrow>Mission</Eyebrow>
            <p className="mt-4 font-display text-3xl text-ink">To help technology leaders connect, collaborate and co-create — through events, conversations and partnerships worth their time.</p>
          </div>
        </div>
      </section>

      {/* Founder's note */}
      <section aria-labelledby="founder-title" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:items-center">
          <Photo label={`Portrait · ${SITE.founder.name}`} tone="warm" ratio="aspect-[4/5]" className="lg:col-span-4" />
          <div className="lg:col-span-7 lg:col-start-6">
            <Eyebrow>A note from our founder</Eyebrow>
            <h2 id="founder-title" className="mt-3 text-3xl lg:text-4xl">Technology connects people. Our job is to make those connections count.</h2>
            <p className="mt-6 text-lg text-muted prose-tp">
              Every edition we run is built on the trust of our partners and the engagement of our community. Our aim is simple: help India’s technology leaders connect, collaborate and co-create.
            </p>
            <p className="mt-6 font-medium text-ink">{SITE.founder.name}<span className="block text-sm font-normal text-muted">{SITE.founder.title}</span></p>
            <div className="mt-6"><PlaceholderNote>Draft wording based on the current site — replace with Noman’s own words.</PlaceholderNote></div>
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section aria-labelledby="ms-title" className="section bg-surface">
        <div className="wrap">
          <SectionHeader id="ms-title" eyebrow="Milestones" title="From one dinner to a national calendar" />
          <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
            {MILESTONES.map((m) => (
              <li key={m.year} className="reveal bg-raised p-8">
                <p className="condensed text-7xl font-semibold leading-none text-brand tabular-nums">{m.year}</p>
                <h3 className="mt-4 font-sans text-lg font-medium tracking-normal">{m.title}</h3>
                <p className="mt-2 text-sm text-muted">{m.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Principles */}
      <section aria-labelledby="pr-title" className="section">
        <div className="wrap">
          <SectionHeader id="pr-title" eyebrow="How we work" title="What we believe" />
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className="reveal border-t-2 border-brand pt-6">
                <p className="font-display text-lg text-brand">0{i + 1}</p>
                <h3 className="mt-2 text-2xl">{p.title}</h3>
                <p className="mt-3 text-muted">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section aria-labelledby="team-title" className="section border-t border-line">
        <div className="wrap">
          <SectionHeader id="team-title" eyebrow="Leadership" title="The team behind the room" intro="The people who curate every guest list, programme and evening." />
          <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
            {TEAM.map((p) => (
              <li key={p.name} className="reveal">
                {p.photo ? (
                  <img src={p.photo} alt={p.name} loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover" />
                ) : (
                  <div className="ph ph-warm relative aspect-[4/5] overflow-hidden rounded-xl" role="img" aria-label={`Portrait placeholder for ${p.name}`}>
                    <div className="ph-fill" />
                    <span className="absolute inset-0 grid place-items-center font-display text-5xl text-brand/60" aria-hidden="true">
                      {p.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                    </span>
                  </div>
                )}
                <h3 className="mt-4 font-sans text-base font-medium tracking-normal">{p.name}</h3>
                <p className="text-sm text-muted">{p.role}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8"><PlaceholderNote>Team portraits to be added.</PlaceholderNote></div>
        </div>
      </section>

      {/* Impact */}
      <section aria-labelledby="impact-a-title" className="on-dark bg-night text-white">
        <div className="wrap py-20">
          <h2 id="impact-a-title" className="eyebrow font-sans text-volt">Our impact</h2>
          <dl className="mt-8 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {STATS.map((s) => (
              <div key={s.label} className="reveal flex flex-col">
                <dt className="order-2 mt-2 inline-flex items-center gap-2 text-sm text-white/80"><Icon name={s.icon} className="size-4 text-volt" />{s.label}</dt>
                <dd className="condensed order-1 text-5xl font-semibold leading-none text-white tabular-nums min-[375px]:text-6xl sm:text-7xl">{s.value}<span className="text-volt">{s.suffix}</span></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Partners */}
      <section aria-labelledby="about-partners" className="section">
        <div className="wrap">
          <SectionHeader id="about-partners" eyebrow="Partners" title="Trusted by the brands that build India’s technology" action={<Button to="/partners">Partner with us</Button>} />
          <div className="mt-12"><LogoGrid partners={PARTNERS.slice(0, 12)} /></div>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
