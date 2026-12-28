import { useState } from 'react'
import { POSTS } from '../data/content'
import { TOPICS } from '../data/events'
import { Link } from '../lib/router'
import { PageHero, Photo, PlaceholderNote, Eyebrow, cx } from '../components/ui'
import { Dateline, PostIndex } from '../components/posts'
import { useLiveContent } from '../lib/useLive'

/* The chip row is only worth its space once there is a real archive to sift,
   and only for topics that actually have posts. */
const FILTER_FROM = 5

export default function Blog({ meta }) {
  const [topic, setTopic] = useState('all')

  /* Posts published since the build appear without one. Until Sanity answers,
     and if it never does, these are the posts the page was built with. */
  const live = useLiveContent()
  const posts = live.posts || POSTS

  const used = Object.keys(TOPICS).filter((k) => posts.some((p) => p.topics?.includes(k)))
  const showFilter = posts.length >= FILTER_FROM && used.length > 1

  const filtering = showFilter && topic !== 'all'
  const shown = filtering ? posts.filter((p) => p.topics?.includes(topic)) : posts

  /* Unfiltered, the newest post leads the page like a front page and the rest
     fall into the index. Filtered, everything is an index row, so the reader
     sees one plain list of what matched. */
  const lead = filtering ? null : shown[0]
  const rest = filtering ? shown : shown.slice(1)

  return (
    <>
      <PageHero
        crumbs={meta.crumbs}
        eyebrow="Blog"
        title={
          <>
            Notes from <span className="mark">the room</span>.
          </>
        }
        intro="What we are hearing from India's technology leaders, between the events."
      />

      {posts.length === 0 && (
        <section className="section">
          <div className="wrap">
            <PlaceholderNote>
              No posts yet. The first one published in the Studio appears here, and gets its own page, automatically.
            </PlaceholderNote>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="posts-title" className="section">
          <div className="wrap">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <Eyebrow>{filtering ? 'Filtered' : 'Latest'}</Eyebrow>
                <h2 id="posts-title" className="mt-3 text-3xl lg:text-4xl">
                  {filtering ? `${TOPICS[topic].label} · ${shown.length} post${shown.length === 1 ? '' : 's'}` : 'From the desk'}
                </h2>
              </div>

              {showFilter && (
                <div role="group" aria-label="Filter posts by topic" className="flex flex-wrap gap-2">
                  {[['all', 'All posts'], ...used.map((k) => [k, TOPICS[k].label])].map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={topic === k}
                      onClick={() => setTopic(k)}
                      className={cx(
                        'inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-150',
                        topic === k ? 'border-ink bg-ink text-paper' : 'border-line text-ink hover:border-brand hover:text-brand',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* The lead: set like the front page of the programme. */}
            {lead && (
              <article className="reveal group relative mt-10 border-t-4 border-cobalt pt-8 lg:mt-12 lg:pt-10">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
                  <div className={lead.cover ? 'lg:col-span-7' : 'lg:col-span-10'}>
                    <Dateline post={lead} />
                    <h3 className="condensed mt-5 max-w-[18ch] text-4xl font-semibold text-ink transition-colors duration-150 group-hover:text-brand sm:text-5xl lg:text-6xl">
                      <Link to={`/blog/${lead.slug}`} className="after:absolute after:inset-0">
                        {lead.title}
                      </Link>
                    </h3>
                    {lead.excerpt && <p className="mt-5 max-w-[55ch] text-lg text-muted">{lead.excerpt}</p>}
                    <span className="mt-7 inline-flex items-center gap-2 font-medium text-brand">
                      Read the post
                      <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1">
                        →
                      </span>
                    </span>
                  </div>

                  {lead.cover && (
                    <div className="lg:order-first lg:col-span-5">
                      <Photo
                        src={lead.cover}
                        alt={lead.coverAlt || ''}
                        ratio="aspect-[16/10] lg:aspect-[4/5]"
                        rounded="rounded-xl"
                        priority
                        className="[&_.ph-img]:transition-transform [&_.ph-img]:duration-300 group-hover:[&_.ph-img]:scale-[1.03]"
                      />
                    </div>
                  )}
                </div>
              </article>
            )}

            {rest.length > 0 && (
              <PostIndex posts={rest} start={lead ? 2 : 1} className={lead ? 'mt-14 lg:mt-20' : 'mt-10'} />
            )}

            {filtering && shown.length === 0 && (
              <p className="mt-10 border-t border-line pt-10 text-muted">
                Nothing under {TOPICS[topic].label} yet.{' '}
                <button type="button" onClick={() => setTopic('all')} className="font-medium text-brand underline underline-offset-4">
                  Show all posts
                </button>
              </p>
            )}
          </div>
        </section>
      )}
    </>
  )
}
