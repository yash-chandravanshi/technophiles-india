/*
 * Content published from /admin, folded into the shapes the pages already use.
 *
 * scripts/fetch-content.mjs writes _remote.json before every build. When
 * nothing is configured that file is empty and every export here is an empty
 * array, so the site falls back to the hand-written content in this folder.
 * Nothing on a page needs to know where its content came from.
 */
import remote from './_remote.json'

const list = (v) => (Array.isArray(v) ? v : [])

export const FETCHED_AT = remote.fetchedAt || null
export const SOURCES = list(remote.sources)

/* ---------------------------------------------------------------- *
 * Roundtables → the same object shape as an entry in EVENTS
 * ---------------------------------------------------------------- */

/**
 * Sanity rows -> the shape an EVENTS entry has.
 *
 * Exported because src/lib/useLive.js runs it on rows fetched in the browser.
 * Build-time and live content therefore come out identical; a page cannot tell
 * which one it was handed.
 */
export const shapeRoundtables = (rows) =>
  list(rows)
  .filter((r) => r.slug && r.title && r.start)
  .map((r) => ({
    slug: r.slug,
    title: r.title,
    kind: r.kind || 'roundtable',
    series: 'roundtable',
    start: r.start,
    end: r.end || undefined,
    city: r.city || null,
    venue: r.venue || null,
    topics: list(r.topics),
    audience: r.audience || undefined,
    summary: r.summary || undefined,
    featured: Boolean(r.featured),
    highlights: list(r.highlights),
    coverage: [],
    // partners render as names; a logo uploaded alongside is registered below
    partners: list(r.partners).map((p) => p?.name).filter(Boolean),
    /* The logo also travels with the event. The global registry below is built
       at build time, so a roundtable published since then would find nothing
       in it and show its partners as plain text. */
    partnerLogos: Object.fromEntries(
      list(r.partners)
        .filter((p) => p?.name && p?.logo)
        .map((p) => [p.name, p.logo]),
    ),
    site: r.site || null,
    video: r.video || null,
    image: r.image || r.hero || null,
    hero: r.hero || r.image || null,
    seriesArt: false,
    gallery: list(r.gallery).map((g) => g?.url).filter(Boolean),
    speakers: list(r.speakers)
      .filter((s) => s?.name)
      .map((s) => ({ name: s.name, role: s.role || '', photo: s.photo || null })),
    agenda: list(r.agenda)
      .filter((a) => a?.item)
      .map((a) => ({ time: a.time || '', item: a.item, detail: a.detail || '' })),
    fromCms: true,
  }))

export const REMOTE_EVENTS = shapeRoundtables(remote.roundtables)

/** Partner logos uploaded in the Studio, so the event page can show them. */
export const shapePartners = (rows) =>
  list(rows)
  .flatMap((r) => list(r.partners))
  .filter((p) => p?.name && p?.logo)
  .map((p) => ({ name: p.name, logo: p.logo }))

export const REMOTE_PARTNERS = shapePartners(remote.roundtables)

/* ---------------------------------------------------------------- *
 * Blog posts
 * ---------------------------------------------------------------- */

/*
 * The first words of a rich-text field, for the places that need a plain
 * sentence: the blog listing, the Google description, the share card.
 */
const leadText = (blocks, max = 300) => {
  const words = list(blocks)
    .filter((b) => b?._type === 'block' && b.style === 'normal')
    .map((b) => list(b.children).map((c) => c?.text || '').join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (words.length <= max) return words
  /* Cut on a word, not mid-syllable, and only add the ellipsis if we cut. */
  return words.slice(0, max).replace(/\s+\S*$/, '') + '…'
}

export const shapePosts = (rows) =>
  list(rows)
  .filter((p) => p.slug && p.title && Array.isArray(p.body))
  .map((p) => ({
    slug: p.slug,
    title: p.title,
    /* A post written without touching Summary still has one, taken from the
       introduction, so the listing and Google are never left blank. */
    excerpt: p.excerpt || leadText(p.intro) || leadText(p.body),
    tldr: p.tldr || '',
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt || '',
    showToc: p.showToc !== false,
    cover: p.cover || null,
    coverAlt: p.coverAlt || '',
    author: p.author?.name
      ? { name: p.author.name, role: p.author.role || '', bio: p.author.bio || '', photo: p.author.photo || null }
      : null,
    intro: Array.isArray(p.intro) && p.intro.length ? p.intro : null,
    body: p.body,
    gallery: list(p.gallery)
      .filter((g) => g?.url)
      .map((g) => ({ url: g.url, alt: g.alt || '', caption: g.caption || '' })),
    faq: list(p.faq)
      .filter((f) => f?.question && f?.answer)
      .map((f) => ({ question: f.question, answer: f.answer })),
    /* Every SEO field is optional and falls back to the real content, so a
       post written without opening that tab still has a correct title, a
       description and a canonical URL. */
    metaTitle: p.metaTitle || '',
    metaDescription: p.metaDescription || '',
    tags: list(p.tags).filter(Boolean),
    keywords: list(p.keywords).filter(Boolean),
    canonicalUrl: p.canonicalUrl || '',
    noindex: p.noindex === true,
    /* 'default' is the fallback for a post saved before this field existed,
       which is also the behaviour a writer would expect. */
    ctaMode: ['default', 'custom', 'off'].includes(p.ctaMode) ? p.ctaMode : 'default',
    cta: shapeCta(p.cta),
  }))

/** A banner is only a banner once it has something to say and somewhere to go. */
export const shapeCta = (c) =>
  c?.heading && c?.label && c?.url
    ? { eyebrow: c.eyebrow || '', heading: c.heading, text: c.text || '', label: c.label, url: c.url }
    : null

/** The shared banner, or null when nobody has written one or it is switched off. */
export const shapeBlogSettings = (row) => {
  const r = Array.isArray(row) ? row[0] : row
  if (!r || r.ctaEnabled === false) return { cta: null }
  return { cta: shapeCta(r.cta) }
}

export const REMOTE_POSTS = shapePosts(remote.posts)
export const REMOTE_BLOG_SETTINGS = shapeBlogSettings(remote.blogSettings)

/* ---------------------------------------------------------------- *
 * Silicon Voices — YouTube supplies the video, the Studio the guest
 * ---------------------------------------------------------------- */

/* "Ravi Kumar | Head of Platform | Silicon Voices" reads as
   "Ravi Kumar | Head of Platform" on a page already titled Silicon Voices. */
const trimShowName = (t) =>
  String(t || '')
    .replace(/\s*[|\-–—]\s*Silicon Voices\s*$/i, '')
    .trim()

export const REMOTE_EPISODES = list(remote.episodes)
  .filter((e) => e.id)
  .map((e) => ({
    id: e.id,
    title: trimShowName(e.title),
    guest: e.guest || '',
    role: e.role || '',
    /* No made-up topic. Without one the episode is still in "All episodes",
       it just does not claim to be about something nobody chose. */
    topic: e.topic || '',
    description: e.description || '',
    thumb: e.thumb || null,
    publishedAt: e.publishedAt || null,
    fromCms: true,
  }))
