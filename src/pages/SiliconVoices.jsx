import { episodeThumb } from '../data/media'
import { useState } from 'react'
import { Mic } from 'lucide-react'
import { EPISODES, EPISODE_TOPICS } from '../data/content'
import { Breadcrumbs, Eyebrow, Button, Photo, cx } from '../components/ui'
import { YouTube } from '../components/media'
import { scrollToId } from '../lib/router'
import { EnquiryForm } from '../components/forms'

export default function SiliconVoices({ meta }) {
  const [feature] = EPISODES
  const [topic, setTopic] = useState('all')
  const list = EPISODES.slice(1).filter((e) => topic === 'all' || e.topic === topic)

  return (
    <>
      <section aria-labelledby="sv-h1" className="on-dark relative overflow-hidden bg-night text-white">
        <div className="wrap grid gap-12 pb-20 pt-32 lg:grid-cols-12 lg:items-center lg:pb-28 lg:pt-40">
          <div className="lg:col-span-5">
            <Breadcrumbs crumbs={meta.crumbs} light />
            <p className="eyebrow mt-10 inline-flex items-center gap-2 text-volt"><Mic className="size-4" aria-hidden="true" /> The Technophiles podcast</p>
            <h1 id="sv-h1" className="condensed mt-4 text-7xl font-semibold text-white sm:text-8xl xl:text-[8rem]">Silicon Voices</h1>
            <p className="mt-6 font-display text-2xl text-white/90">Conversations that inspire the next generation.</p>
            <p className="mt-4 max-w-[48ch] text-lg text-white/80">
              Real conversations with India’s technology leaders on innovation, leadership, technology and what’s next — recorded at our events and in the studio.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to={`https://www.youtube.com/watch?v=${feature.id}`} variant="light" icon="external">Watch on YouTube</Button>
              <Button variant="outline-light" icon={null} onClick={() => scrollToId('guest')}>Become a guest</Button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <YouTube id={feature.id} title={[feature.title, feature.guest].filter(Boolean).join(' — ')} poster={feature.thumb} priority />
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display text-xl text-white">Featured: {feature.title}</p>
              <p className="text-sm text-white/75">{feature.guest}{feature.role ? ` · ${feature.role}` : ''}</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="eps-title" className="section">
        <div className="wrap">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>Latest episodes</Eyebrow>
              <h2 id="eps-title" className="mt-3 text-3xl lg:text-4xl">Watch the conversations</h2>
            </div>
            <div role="group" aria-label="Filter episodes by topic" className="flex flex-wrap gap-2">
              {Object.entries(EPISODE_TOPICS).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={topic === k}
                  onClick={() => setTopic(k)}
                  className={cx('inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-150', topic === k ? 'border-ink bg-ink text-paper' : 'border-line text-ink hover:border-brand hover:text-brand')}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((ep) => (
              <li key={ep.id} className="reveal">
                <YouTube id={ep.id} title={[ep.title, ep.guest].filter(Boolean).join(' — ')} poster={ep.thumb} className="rounded-xl" />
                {EPISODE_TOPICS[ep.topic] && <p className="mt-4 eyebrow text-brand">{EPISODE_TOPICS[ep.topic]}</p>}
                <h3 className="mt-2 text-xl">{ep.title}</h3>
                {(ep.guest || ep.role) && <p className="mt-1 text-sm text-muted">{[ep.guest, ep.role].filter(Boolean).join(' · ')}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="guests-title" className="section bg-surface">
        <div className="wrap">
          <Eyebrow>Guests</Eyebrow>
          <h2 id="guests-title" className="mt-3 text-3xl lg:text-4xl">Who we’ve spoken with</h2>
          <ul className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {EPISODES.map((ep) => (
              <li key={ep.id} className="reveal">
                <a href={`https://www.youtube.com/watch?v=${ep.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${ep.guest || ep.title} on YouTube (opens in a new tab)`} className="block"><Photo src={episodeThumb(ep)} alt="" ratio="aspect-video" rounded="rounded-xl" /></a>
                <p className="mt-3 text-sm font-medium text-ink">{ep.guest || ep.title}</p>
                {ep.role && <p className="text-xs text-muted">{ep.role}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="guest" aria-labelledby="guest-title" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Become a guest</Eyebrow>
            <h2 id="guest-title" className="mt-3 text-3xl">Have something worth saying?</h2>
            <p className="mt-4 text-muted">We’re always looking for technology leaders with a point of view. Suggest yourself — or someone whose story should be heard.</p>
          </div>
          <div className="rounded-lg border border-line p-6 sm:p-10 lg:col-span-8">
            <EnquiryForm type="guest" id="sv-guest" />
          </div>
        </div>
      </section>
    </>
  )
}
