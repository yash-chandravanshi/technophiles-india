/*
 * The furniture around a blog post: contents, TL;DR, share row, author box
 * and the promotional banner.
 *
 * Each piece renders nothing at all when it has no content, so a short post
 * with no headings, no author and no banner is still a clean page rather than
 * a run of empty boxes.
 */
import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { SITE } from '../data/site'
import { formatDate, initials } from '../lib/format'
import { Link } from '../lib/router'
import { Button, cx } from './ui'


/* ------------------------------------------------------------------ *
 * Contents
 * ------------------------------------------------------------------ */

/* One heading is not a list, it is a heading. Two is the point at which a
   contents block starts saving the reader anything. */
const TOC_FROM = 2

export function Contents({ items = [], className }) {
  if (items.length < TOC_FROM) return null

  /* Numbered by section, so a sub-heading between two sections does not make
     the count jump from 02 to 04. */
  let section = 0

  return (
    <nav aria-labelledby="toc-title" className={cx('rounded-xl border border-line bg-surface p-6 lg:p-7', className)}>
      <h2 id="toc-title" className="eyebrow text-muted">
        In this article
      </h2>
      <ol className="mt-4 space-y-2.5">
        {items.map((h) => (
          <li key={h.id} className={cx('flex gap-3', h.level === 3 && 'pl-9')}>
            {h.level === 2 && (
              <span aria-hidden="true" className="condensed w-6 shrink-0 tabular-nums text-muted">
                {String((section += 1)).padStart(2, '0')}
              </span>
            )}
            <a href={`#${h.id}`} className="text-ink underline-offset-4 hover:text-brand hover:underline">
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ------------------------------------------------------------------ *
 * TL;DR
 * ------------------------------------------------------------------ */

export function Tldr({ text, className }) {
  if (!text?.trim()) return null
  return (
    <aside className={cx('rounded-xl border border-line border-l-4 border-l-cobalt bg-surface p-6 lg:p-7', className)}>
      <p className="eyebrow text-muted">In short</p>
      <p className="mt-3 whitespace-pre-line text-lg text-ink">{text}</p>
    </aside>
  )
}

/* ------------------------------------------------------------------ *
 * Share
 * ------------------------------------------------------------------ */

/*
 * Named in words rather than drawn as logos: the site is typographic (see
 * DESIGN.md), a row of text pills sits in it better than three brand marks,
 * and it keeps other companies' trademarks off the page.
 *
 * X's share endpoint is still twitter.com and still works; the brand changed,
 * the URL did not.
 */
const TARGETS = [
  { name: 'LinkedIn', href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  { name: 'X', href: (u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
  { name: 'WhatsApp', href: (u, t) => `https://wa.me/?text=${t}%20${u}` },
]

export function ShareRow({ title, path, className }) {
  const [copied, setCopied] = useState(false)
  const url = `${SITE.url}${path}`
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)

  /* The clipboard API needs a secure context and a permission that can be
     refused, so a failure is normal rather than exceptional: say nothing and
     leave the address on screen for the reader to copy by hand. */
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignored */
    }
  }

  return (
    <div className={cx('flex flex-wrap items-center gap-3', className)}>
      <span className="eyebrow text-muted">Share</span>
      {TARGETS.map((s) => (
        <a
          key={s.name}
          href={s.href(u, t)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center rounded-full border border-line px-4 text-sm text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
        >
          {s.name}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label="Copy link to this post"
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
      >
        {copied ? <Check aria-hidden="true" className="size-4" /> : <Link2 aria-hidden="true" className="size-4" />}
        {copied ? 'Copied' : 'Copy link'}
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * Author
 * ------------------------------------------------------------------ */

export function AuthorCard({ author, className }) {
  const name = author?.name || 'Technophiles India'
  return (
    <div className={cx('rounded-xl border border-line bg-surface p-7 lg:p-9', className)}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {author?.photo ? (
          <img src={author.photo} alt="" className="size-14 shrink-0 rounded-full object-cover" />
        ) : (
          /* Initials rather than a grey circle: a post without an author photo
             is a normal post, not a missing asset. */
          <div
            aria-hidden="true"
            className="condensed grid size-14 shrink-0 place-items-center rounded-full border border-line bg-raised text-lg font-semibold text-muted"
          >
            {initials(name)}
          </div>
        )}
        <div className="min-w-0">
          <p className="eyebrow text-muted">{author?.name ? 'Written by' : 'Published by'}</p>
          <p className="mt-1.5 font-display text-xl text-ink">{name}</p>
          {author?.role && <p className="text-sm text-muted">{author.role}</p>}
          {author?.bio && <p className="mt-3 max-w-[60ch] text-muted">{author.bio}</p>}
          <Link to="/blog" className="mt-4 inline-block text-sm font-medium text-brand underline-offset-4 hover:underline">
            All articles →
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * The promotional banner
 * ------------------------------------------------------------------ */

/**
 * Edited once under Blog settings in the Studio and shown at the foot of every
 * post, unless that post writes its own or turns it off. See `ctaFor`.
 */
export function CtaBanner({ cta, className }) {
  if (!cta) return null
  /* Cobalt with `on-dark`, the same treatment as the site's closing call to
     action. A dark panel would read as a panel in light mode and vanish into
     the page in dark mode; this one holds in both. */
  return (
    <aside className={cx('on-dark overflow-hidden rounded-xl bg-cobalt p-8 text-white lg:p-12', className)}>
      <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div className="min-w-0">
          {cta.eyebrow && <p className="eyebrow text-white/70">{cta.eyebrow}</p>}
          <p className="condensed mt-3 max-w-[20ch] text-3xl font-semibold text-white lg:text-4xl">{cta.heading}</p>
          {cta.text && <p className="mt-3 max-w-[50ch] text-white/80">{cta.text}</p>}
        </div>
        <Button to={cta.url} variant="light" className="shrink-0">
          {cta.label}
        </Button>
      </div>
    </aside>
  )
}

/* ------------------------------------------------------------------ *
 * Dates
 * ------------------------------------------------------------------ */

/** "Updated 4 January 2027", printed only when a revision date was set. */
export function UpdatedNote({ date, className }) {
  if (!date) return null
  return <p className={cx('eyebrow text-muted', className)}>Updated {formatDate(date)}</p>
}
