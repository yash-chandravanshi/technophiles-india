import { BLOG_SETTINGS, POSTS } from '../data/content'
import { Link } from '../lib/router'
import { PageHero, Photo, PlaceholderNote, Eyebrow } from '../components/ui'
import { CtaBanner } from '../components/article'
import { Dateline, PostIndex } from '../components/posts'
import { useLiveContent } from '../lib/useLive'

export default function Blog({ meta }) {
  /* Posts published since the build appear without one. Until Sanity answers,
     and if it never does, these are the posts the page was built with. */
  const live = useLiveContent()
  const posts = live.posts || POSTS
  const cta = (live.blogSettings || BLOG_SETTINGS)?.cta || null

  /* The newest post leads the page like a front page; the rest fall into the
     typographic index below it. */
  const lead = posts[0]
  const rest = posts.slice(1)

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
            <div>
              <Eyebrow>Latest</Eyebrow>
              <h2 id="posts-title" className="mt-3 text-3xl lg:text-4xl">
                From the desk
              </h2>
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

            {rest.length > 0 && <PostIndex posts={rest} start={2} className="mt-14 lg:mt-20" />}

            {/* The same banner the posts carry, edited once in Blog settings. */}
            {cta && <CtaBanner cta={cta} className="mt-16 lg:mt-20" />}
          </div>
        </section>
      )}
    </>
  )
}
