/*
 * Blog furniture, shared by the index and the post page.
 *
 * The site is printed matter ("Run of Show" — see DESIGN.md), so posts are set
 * like dispatches in a conference programme: a monospace dateline, condensed
 * poster headlines and a typographic index, rather than another grid of
 * bordered cards. DESIGN.md lists "typographic index rows" as one of the
 * section patterns; this is where the blog uses it.
 */
import { ArrowRight } from 'lucide-react'
import { TOPICS } from '../data/events'
import { formatDate } from '../lib/format'
import { Link } from '../lib/router'
import { cx, Photo } from './ui'

export const topicOf = (post) => (post.topics?.[0] && TOPICS[post.topics[0]]) || null

/** Rounded minutes at ~220 wpm over the Portable Text body; 0 when there is no body. */
export function readingTime(body) {
  if (!Array.isArray(body)) return 0
  let words = 0
  for (const block of body) {
    if (block?._type !== 'block') continue
    for (const child of block.children || []) {
      words += String(child.text || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length
    }
  }
  return words ? Math.max(1, Math.round(words / 220)) : 0
}

/** The cobalt (or volt) topic tag used on datelines and index rows. */
export function TopicTag({ post, light, className }) {
  const topic = topicOf(post)
  if (!topic) return null
  return (
    <span
      className={cx(
        'eyebrow rounded-sm px-1.5 py-0.5',
        light ? 'bg-volt text-night' : 'bg-cobalt text-white',
        className,
      )}
    >
      {topic.label}
    </span>
  )
}

/**
 * The mono rail that sits above a headline: topic, date, reading time.
 * Separators are rendered rather than typed so they never land at the start
 * of a wrapped line.
 */
export function Dateline({ post, light, showTopic = true, className }) {
  const mins = readingTime(post.body)
  const bits = [formatDate(post.publishedAt)]
  if (post.author?.name) bits.push(post.author.name)
  if (mins) bits.push(`${mins} min read`)

  const tag = showTopic && topicOf(post)

  return (
    <p className={cx('flex flex-wrap items-center gap-x-2.5 gap-y-2', className)}>
      {tag && <TopicTag post={post} light={light} />}
      {bits.map((bit, i) => (
        <span key={bit} className={cx('eyebrow flex items-center gap-2.5', light ? 'text-white/70' : 'text-muted')}>
          {/* A dot goes before a bit only when something already precedes it. */}
          {(i > 0 || tag) && (
            <span aria-hidden="true" className={cx('size-1 rounded-full', light ? 'bg-white/35' : 'bg-line')} />
          )}
          <span className="tabular-nums">{bit}</span>
        </span>
      ))}
    </p>
  )
}

/**
 * One row of the typographic index: a hanging number, the dateline, the
 * headline and a small plate. The whole row is the link.
 */
function PostRow({ post, n }) {
  return (
    <li className="reveal group relative border-t border-line transition-colors duration-150 hover:bg-raised">
      <div className="grid items-start gap-x-6 gap-y-3 py-7 sm:grid-cols-[3.5rem_1fr_auto] sm:py-8">
        <span
          aria-hidden="true"
          className="condensed hidden text-3xl font-medium text-line transition-colors duration-150 group-hover:text-brand sm:block"
        >
          {String(n).padStart(2, '0')}
        </span>

        <div className="min-w-0">
          <Dateline post={post} />
          <h3 className="mt-3 max-w-[32ch] text-2xl text-ink transition-colors duration-150 group-hover:text-brand">
            <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0">
              {post.title}
            </Link>
          </h3>
          {post.excerpt && <p className="mt-2 line-clamp-2 max-w-[60ch] text-muted">{post.excerpt}</p>}
        </div>

        {/* A post without a cover is a normal post, not a missing asset, so it
            gets no placeholder plate — just the row, a little shorter. */}
        <div className="flex items-center gap-5 sm:justify-self-end">
          {post.cover && (
            <Photo
              src={post.cover}
              alt=""
              ratio="aspect-[4/3]"
              className="w-28 shrink-0 sm:w-36 [&_.ph-img]:transition-transform [&_.ph-img]:duration-300 group-hover:[&_.ph-img]:scale-105"
            />
          )}
          <ArrowRight
            aria-hidden="true"
            className="size-5 shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-1 group-hover:text-brand"
          />
        </div>
      </div>
    </li>
  )
}

/**
 * The index itself. `start` continues the numbering when a lead post has
 * already been shown above it.
 */
export function PostIndex({ posts, start = 1, className }) {
  if (!posts.length) return null
  return (
    <ul className={cx('border-b border-line', className)}>
      {posts.map((post, i) => (
        <PostRow key={post.slug} post={post} n={start + i} />
      ))}
    </ul>
  )
}
