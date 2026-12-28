import { POSTS, getPost } from '../data/content'
import { TOPICS } from '../data/events'
import { formatDate } from '../lib/format'
import { Link } from '../lib/router'
import { Breadcrumbs, Eyebrow, cx } from '../components/ui'
import { PortableText } from '../components/portable'
import NotFound from './NotFound'

export default function BlogPost({ params, meta }) {
  const post = getPost(params.slug)
  if (!post) return <NotFound meta={meta} />

  const topic = post.topics?.[0] && TOPICS[post.topics[0]]
  const more = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3)

  return (
    <>
      <header className="section pb-0">
        <div className="wrap">
          <Breadcrumbs items={meta.crumbs} />
          <div className="mt-8 max-w-[52rem]">
            <Eyebrow>{topic ? topic.label : 'Blog'}</Eyebrow>
            <h1 className="mt-5 text-4xl lg:text-6xl">{post.title}</h1>
            {post.excerpt && <p className="mt-6 max-w-[60ch] text-xl text-muted">{post.excerpt}</p>}

            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-6">
              {post.author?.photo && (
                <img src={post.author.photo} alt="" className="size-11 rounded-full object-cover" />
              )}
              <p className="text-sm">
                {post.author?.name && <span className="font-medium text-ink">{post.author.name}</span>}
                {post.author?.role && <span className="text-muted"> · {post.author.role}</span>}
                {post.author?.name && <span className="text-muted"> · </span>}
                <time dateTime={post.publishedAt} className="text-muted">{formatDate(post.publishedAt)}</time>
              </p>
            </div>
          </div>
        </div>
      </header>

      {post.cover && (
        <div className="wrap mt-12">
          <img src={post.cover} alt={post.coverAlt || ''} className="aspect-[16/8] w-full rounded-lg object-cover" />
        </div>
      )}

      <article className="section">
        <div className="wrap">
          <PortableText value={post.body} />
        </div>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="section border-t border-line">
          <div className="wrap">
            <h2 id="more-title" className="text-3xl">More from the blog</h2>
            <ul className={cx('mt-8 grid gap-6', more.length > 1 && 'md:grid-cols-2', more.length > 2 && 'lg:grid-cols-3')}>
              {more.map((p) => (
                <li key={p.slug} className="group relative rounded-lg border border-line p-6 hover:border-brand/40">
                  <p className="text-sm text-muted">{formatDate(p.publishedAt)}</p>
                  <h3 className="mt-2 font-sans text-lg font-medium tracking-normal">
                    <Link to={`/blog/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
                      {p.title}
                    </Link>
                  </h3>
                  {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{p.excerpt}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
