import { POSTS, getPost } from '../data/content'
import { Breadcrumbs, Photo, Button } from '../components/ui'
import { PortableText } from '../components/portable'
import { Dateline, PostIndex, topicOf } from '../components/posts'
import NotFound from './NotFound'
import { useLiveContent, stillWaiting } from '../lib/useLive'
import { PagePending } from '../components/pending'

export default function BlogPost({ params, meta }) {
  /* A post published since the last build has no prerendered page, so look in
     Sanity too before deciding it does not exist. */
  const live = useLiveContent()
  const posts = live.posts || POSTS
  const post = getPost(params.slug) || posts.find((p) => p.slug === params.slug)
  if (!post) return stillWaiting(live) ? <PagePending /> : <NotFound meta={meta} />

  const topic = topicOf(post)
  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 3)

  return (
    <>
      <header className="relative overflow-hidden border-b border-line bg-paper pt-32 pb-14 lg:pt-40 lg:pb-16">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-2 bg-cobalt" />
        <div className="wrap">
          <Breadcrumbs crumbs={meta.crumbs} />

          <Dateline post={post} className="mt-10" />

          <h1 className="condensed mt-6 max-w-[20ch] text-5xl font-semibold text-ink sm:text-6xl lg:text-7xl">
            {post.title}
          </h1>

          {post.excerpt && <p className="mt-7 max-w-[58ch] font-display text-xl text-muted lg:text-2xl">{post.excerpt}</p>}

          {post.author?.name && (
            <div className="mt-9 flex items-center gap-4 border-t border-line pt-7">
              {post.author.photo && (
                <img src={post.author.photo} alt="" className="size-12 rounded-full object-cover" />
              )}
              <p className="text-sm">
                <span className="block font-medium text-ink">{post.author.name}</span>
                {post.author.role && <span className="block text-muted">{post.author.role}</span>}
              </p>
            </div>
          )}
        </div>
      </header>

      {post.cover && (
        <figure className="wrap mt-10 lg:mt-14">
          <Photo
            src={post.cover}
            alt={post.coverAlt || ''}
            label={post.title}
            ratio="aspect-[16/9] lg:aspect-[21/9]"
            rounded="rounded-xl"
            priority
          />
          {post.coverAlt && <figcaption className="eyebrow mt-3 text-muted">{post.coverAlt}</figcaption>}
        </figure>
      )}

      <article className="section">
        <div className="wrap">
          <PortableText value={post.body} />
        </div>
      </article>

      {post.gallery?.length > 0 && (
        <section aria-labelledby="gallery-title" className="pb-16 lg:pb-20">
          <div className="wrap">
            <h2 id="gallery-title" className="text-2xl text-ink">
              Gallery
            </h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {post.gallery.map((g) => (
                <li key={g.url}>
                  <figure className="reveal">
                    <img
                      src={g.url}
                      alt={g.alt}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full rounded-xl bg-surface object-cover"
                    />
                    {g.caption && <figcaption className="eyebrow mt-2 text-muted">{g.caption}</figcaption>}
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Also published as FAQPage structured data (see seo.js), which is what
          lets these answers show directly in Google results. */}
      {post.faq?.length > 0 && (
        <section aria-labelledby="faq-title" className="pb-16 lg:pb-20">
          <div className="wrap">
            <h2 id="faq-title" className="text-2xl text-ink">
              Frequently asked questions
            </h2>
            <dl className="mt-6 max-w-[65ch] border-t border-line">
              {post.faq.map((f) => (
                <div key={f.question} className="border-b border-line py-6">
                  <dt className="font-display text-xl text-ink">{f.question}</dt>
                  <dd className="mt-2 whitespace-pre-line text-muted">{f.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Byline card: who wrote it, and a way back into the programme. */}
      <section aria-label="About the author" className="pb-20 lg:pb-28">
        <div className="wrap">
          <div className="flex flex-col gap-6 rounded-xl border border-line bg-surface p-7 sm:flex-row sm:items-center sm:justify-between lg:p-9">
            <div className="flex items-center gap-4">
              {post.author?.photo && (
                <img src={post.author.photo} alt="" className="size-14 shrink-0 rounded-full object-cover" />
              )}
              <div>
                <p className="eyebrow text-muted">{post.author?.name ? 'Written by' : 'Published by'}</p>
                <p className="mt-1.5 font-display text-xl text-ink">{post.author?.name || 'Technophiles India'}</p>
                {post.author?.role && <p className="text-sm text-muted">{post.author.role}</p>}
              </div>
            </div>
            <Button to={topic ? topic.path : '/events'} variant="secondary">
              {topic ? `See ${topic.label} events` : 'See upcoming events'}
            </Button>
          </div>
        </div>
      </section>

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="section border-t border-line bg-surface">
          <div className="wrap">
            <h2 id="more-title" className="text-3xl lg:text-4xl">
              More from the blog
            </h2>
            <PostIndex posts={more} className="mt-8" />
          </div>
        </section>
      )}
    </>
  )
}
