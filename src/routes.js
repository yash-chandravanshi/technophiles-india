import { EVENTS, ROUNDTABLE_PAGES, getEvent, getRoundtable } from './data/events'
import { SERVICES, TOPIC_PAGES, POSTS, getPost } from './data/content'

const STATIC = {
  '/': 'home',
  '/about': 'about',
  '/what-we-do': 'whatWeDo',
  '/events': 'events',
  '/events/past': 'eventsPast',
  '/event-calendar-2027': 'calendar',
  '/silicon-voices': 'siliconVoices',
  '/partners': 'partners',
  '/insights': 'insights',
  '/blog': 'blog',
  '/contact': 'contact',
  '/privacy': 'privacy',
  '/terms': 'terms',
}

const TOPIC_BY_PATH = Object.fromEntries(Object.entries(TOPIC_PAGES).map(([k, t]) => [t.path, k]))

/** Resolve a path to a page key + params. Unknown paths resolve to notFound. */
export function resolve(path) {
  const p = path.replace(/\/+$/, '') || '/'
  if (STATIC[p]) return { page: STATIC[p], params: {} }
  if (TOPIC_BY_PATH[p]) return { page: 'topic', params: { topic: TOPIC_BY_PATH[p] } }
  let m = p.match(/^\/events\/([a-z0-9-]+)$/)
  if (m && getEvent(m[1])) return { page: 'event', params: { slug: m[1] } }
  /* Roundtables and posts are created in /admin between builds, so these two
     accept any well-formed slug. The page itself decides: it renders from
     built-in content, or asks Sanity, and only then shows a 404. Events stay
     strict because they are curated in the repo, not the Studio. */
  m = p.match(/^\/roundtables\/([a-z0-9-]+)$/)
  if (m) return { page: 'roundtable', params: { slug: m[1] } }
  m = p.match(/^\/blog\/([a-z0-9-]+)$/)
  if (m) return { page: 'post', params: { slug: m[1] } }
  m = p.match(/^\/what-we-do\/([a-z0-9-]+)$/)
  if (m && SERVICES.some((s) => s.slug === m[1])) return { page: 'service', params: { slug: m[1] } }
  return { page: 'notFound', params: {} }
}

/** Every indexable path — used by the prerenderer and the sitemap. */
export function allPaths() {
  return [
    ...Object.keys(STATIC),
    ...Object.values(TOPIC_PAGES).map((t) => t.path),
    ...SERVICES.map((s) => `/what-we-do/${s.slug}`),
    ...EVENTS.map((e) => `/events/${e.slug}`),
    ...ROUNDTABLE_PAGES.map((e) => `/roundtables/${e.slug}`),
    ...POSTS.map((p) => `/blog/${p.slug}`),
  ]
}
