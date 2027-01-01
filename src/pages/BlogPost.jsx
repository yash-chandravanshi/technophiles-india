import { BLOG_SETTINGS, POSTS, ctaFor, getPost } from '../data/content'
import { Breadcrumbs, Photo, cx } from '../components/ui'
import { PortableText, headingIds, headingsAcross } from '../components/portable'
import { AuthorCard, Contents, CtaBanner, ShareRow, Tldr, UpdatedNote } from '../components/article'
import { Dateline, PostIndex } from '../components/posts'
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

  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 3)
  const cta = ctaFor(post, live.blogSettings || BLOG_SETTINGS)
  const path = `/blog/${post.slug}`

  /* The introduction already opens the piece at standfirst size, so the body
     starts at reading size rather than giving the reader a second one. */
  const hasIntro = Array.isArray(post.intro) && post.intro.length > 0

  /* One numbering across both fields: the contents list covers headings the
     writer put in the introduction as well, and two identical headings in
     different fields still get two distinct anchors. */
  const headings = headingsAcross([post.intro, post.body])
  const ids = headingIds([post.intro, post.body])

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

          {!hasIntro && post.excerpt && (
            <p className="mt-7 max-w-[58ch] font-display text-xl text-muted lg:text-2xl">{post.excerpt}</p>
          )}

          <UpdatedNote date={post.updatedAt} className="mt-7" />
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
          <Tldr text={post.tldr} className="max-w-[65ch]" />

          {/* Contents before the writing, so every link in it points forward. */}
          {post.showToc && <Contents items={headings} className={cx('max-w-[65ch]', post.tldr && 'mt-8')} />}

          {hasIntro && <PortableText value={post.intro} ids={ids} className="mt-12" />}

          <PortableText value={post.body} ids={ids} standfirst={!hasIntro} className="mt-12" />

          <ShareRow title={post.title} path={path} className="mt-14 max-w-[65ch] border-t border-line pt-8" />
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
              {post.faq.map((f, i) => (
                <div key={f.question} className="grid gap-x-5 border-b border-line py-6 sm:grid-cols-[3rem_1fr]">
                  <span aria-hidden="true" className="condensed hidden text-2xl text-line tabular-nums sm:block">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <dt className="font-display text-xl text-ink">{f.question}</dt>
                    <dd className="mt-2 whitespace-pre-line text-muted">{f.answer}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {cta && (
        <section aria-label="What to do next" className="pb-16 lg:pb-20">
          <div className="wrap">
            <CtaBanner cta={cta} />
          </div>
        </section>
      )}

      <section aria-label="About the author" className="pb-20 lg:pb-28">
        <div className="wrap">
          <AuthorCard author={post.author} />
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
