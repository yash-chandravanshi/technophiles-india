import { POSTS } from '../data/content'
import { TOPICS } from '../data/events'
import { formatDate } from '../lib/format'
import { Link } from '../lib/router'
import { PageHero, Photo, PlaceholderNote } from '../components/ui'

export default function Blog({ meta }) {
  const [lead, ...rest] = POSTS
  return (
    <>
      <PageHero
        crumbs={meta.crumbs}
        eyebrow="Blog"
        title="Notes from the room."
        intro="What we are hearing from India's technology leaders, between the events."
      />

      <section aria-labelledby="posts-title" className="section">
        <div className="wrap">
          <h2 id="posts-title" className="sr-only">All posts</h2>

          {!lead && (
            <PlaceholderNote>
              No posts yet. The first one published in the Studio appears here, and gets its own page, automatically.
            </PlaceholderNote>
          )}

          {lead && (
            <article className="group reveal relative grid gap-8 rounded-lg border border-line p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                {lead.cover ? (
                  <img src={lead.cover} alt={lead.coverAlt || ''} className="aspect-[16/10] w-full rounded-lg object-cover" />
                ) : (
                  <Photo label={lead.title} ratio="aspect-[16/10]" />
                )}
              </div>
              <div className="lg:col-span-6">
                <Meta post={lead} />
                <h3 className="mt-3 text-2xl lg:text-3xl">
                  <Link to={`/blog/${lead.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
                    {lead.title}
                  </Link>
                </h3>
                {lead.excerpt && <p className="mt-3 text-muted">{lead.excerpt}</p>}
                <span className="mt-5 inline-block font-medium text-brand">Read the post →</span>
              </div>
            </article>
          )}

          {rest.length > 0 && (
            <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.slug} className="group reveal relative flex flex-col rounded-lg border border-line p-6 hover:border-brand/40">
                  {p.cover ? (
                    <img src={p.cover} alt={p.coverAlt || ''} className="mb-5 aspect-[16/9] w-full rounded-lg object-cover" />
                  ) : (
                    <Photo label={p.title} ratio="aspect-[16/9]" className="mb-5" />
                  )}
                  <Meta post={p} />
                  <h3 className="mt-2 font-sans text-lg font-medium tracking-normal">
                    <Link to={`/blog/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
                      {p.title}
                    </Link>
                  </h3>
                  {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{p.excerpt}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}

function Meta({ post }) {
  const topic = post.topics?.[0] && TOPICS[post.topics[0]]
  return (
    <p className="text-sm">
      {topic && <span className="font-display text-lg font-medium text-brand">{topic.label}</span>}
      {topic && <span className="text-muted"> · </span>}
      <span className="text-muted">{formatDate(post.publishedAt)}</span>
      {post.author?.name && <span className="text-muted"> · {post.author.name}</span>}
    </p>
  )
}
