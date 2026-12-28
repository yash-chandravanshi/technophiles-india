import { ArrowUpRight, Newspaper } from 'lucide-react'
import { MEDIA, EPISODES } from '../data/content'
import { pastEvents, getEvent } from '../data/events'
import { SITE } from '../data/site'
import { formatDate } from '../lib/format'
import { Link } from '../lib/router'
import { PageHero, SectionHeader, Photo, Button } from '../components/ui'
import { YouTube } from '../components/media'
import { ArticleThumb } from '../components/press'

export default function Insights({ meta }) {
  const [lead, ...rest] = MEDIA
  const highlights = pastEvents().filter((e) => e.highlights.length).slice(0, 4)
  return (
    <>
      <PageHero crumbs={meta.crumbs} eyebrow="Insights & media" title="News, highlights and ideas from the community." intro="Coverage of Technophiles India events, highlights from the room and conversations from Silicon Voices." />

      <section aria-labelledby="news-title" className="section">
        <div className="wrap">
          <SectionHeader id="news-title" eyebrow="In the news" title="Recognised by the industry. Trusted by leaders." />
          <article className="group reveal relative mt-12 grid gap-8 rounded-lg border border-line p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <ArticleThumb m={lead} className="lg:col-span-6" />
            <div className="lg:col-span-6">
              <p className="text-sm"><span className="font-display font-medium text-lg  text-brand">{lead.publication}</span><span className="text-muted"> · {lead.date}</span></p>
              <h3 className="mt-3 text-2xl lg:text-3xl">
                <a href={lead.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 group-hover:text-brand">{lead.headline}</a>
              </h3>
              <p className="mt-3 text-muted">{lead.summary}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 font-medium text-brand">Read on The Economic Times <ArrowUpRight className="size-4" aria-hidden="true" /></span>
            </div>
          </article>
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {rest.map((m) => (
              <li key={m.id} className="group reveal relative flex flex-col rounded-lg border border-line p-6 hover:border-brand/40">
                <ArticleThumb m={m} size="sm" className="mb-5 aspect-[16/7]" />
                <p className="text-sm"><span className="font-display font-medium text-lg  text-brand">{m.publication}</span><span className="text-muted"> · {m.date}</span></p>
                <h3 className="mt-2 font-sans text-lg font-medium tracking-normal">
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 group-hover:text-brand">{m.headline}</a>
                </h3>
                {m.event && <p className="mt-2 text-sm text-muted">About: {getEvent(m.event)?.title}</p>}
                {m.alsoIn && (
                  <p className="relative z-10 mt-3 text-sm text-muted">
                    Also in:{' '}
                    {m.alsoIn.map((a, i) => (
                      <span key={a.name}>
                        <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-brand underline-offset-4 hover:underline">{a.name}</a>
                        {i < m.alsoIn.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </p>
                )}
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-brand">Read article <ArrowUpRight className="size-4" aria-hidden="true" /></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="hl-title" className="section bg-surface">
        <div className="wrap">
          <SectionHeader id="hl-title" eyebrow="Event highlights" title="From the room" />
          <ul className="mt-12 grid gap-8 md:grid-cols-2">
            {highlights.map((e) => (
              <li key={e.slug} className="group reveal relative">
                <Photo src={e.gallery[0] || e.hero || e.image} alt={e.title} label={`${e.title} highlights`} tone="warm" ratio="aspect-[16/9]" />
                <p className="mt-4 text-sm text-muted">{formatDate(e.start)} · {[e.venue, e.city].filter(Boolean).join(', ')}</p>
                <h3 className="mt-1 text-2xl"><Link to={`/events/${e.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">{e.title}</Link></h3>
                <ul className="mt-3 grid gap-1 text-muted">
                  {e.highlights.slice(0, 2).map((h) => <li key={h}>— {h}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="ii-title" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader align="stack" id="ii-title" eyebrow="Industry insights" title="Ideas from the conversations" />
            <div className="mt-8 rounded-lg border border-line bg-paper p-8">
              <Newspaper className="size-6 text-brand" aria-hidden="true" />
              <h3 className="mt-4 text-xl">Our first insight pieces are on the way</h3>
              <p className="mt-2 text-muted">Takeaways from our roundtables and conferences will be published here. Follow us on LinkedIn or YouTube to see them first.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to={SITE.social[0].url} variant="outline" icon="external">Follow on LinkedIn</Button>
                <Button to={SITE.social.find((x) => x.name === 'YouTube').url} variant="outline" icon="external">Subscribe on YouTube</Button>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <h3 className="eyebrow font-sans text-brand">Silicon Voices</h3>
            <ul className="mt-4 grid gap-8 sm:grid-cols-2">
              {EPISODES.slice(1, 5).map((ep) => (
                <li key={ep.id}>
                  <YouTube id={ep.id} title={ep.title} poster={ep.thumb} className="rounded-xl" />
                  <p className="mt-3 font-display text-xl">{ep.title}</p>
                  {ep.guest && <p className="text-sm text-muted">{ep.guest}</p>}
                </li>
              ))}
            </ul>
            <Link to="/silicon-voices" className="mt-8 inline-block font-medium text-brand underline-offset-4 hover:underline">All episodes →</Link>
          </div>
        </div>
      </section>
    </>
  )
}
