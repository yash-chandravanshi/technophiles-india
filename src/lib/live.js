/*
 * Content published since the last build, fetched in the browser.
 *
 * The site is prerendered, so every page is HTML that was correct at build
 * time. That is what makes it fast and indexable, and it is also why a
 * roundtable published two minutes ago is not in it. This module closes that
 * gap: the page renders its built-in content immediately, then asks Sanity
 * what exists now and fills in anything newer.
 *
 * Design notes:
 * - ONE request per page load, shared by every component that asks. The query
 *   returns roundtables and posts together for that reason.
 * - The API CDN endpoint, not the uncached one. Sanity's free plan allows 1M
 *   CDN requests a month against 250k uncached, and the CDN is purged when
 *   content is published, so it is both cheaper and current.
 * - Every failure is silent. If Sanity is down, over quota, or simply not
 *   configured, the page keeps the content it was built with. A visitor sees
 *   a slightly older site, never a broken one.
 * - Nothing here runs during server rendering.
 */
import { LIVE } from '../data/groq'

const PROJECT = import.meta.env.VITE_SANITY_PROJECT_ID
const DATASET = import.meta.env.VITE_SANITY_DATASET || 'production'
const API_VERSION = 'v2024-01-01'

/** Long enough for a slow phone, short enough not to hold a spinner forever. */
const TIMEOUT_MS = 8000

export const configured = Boolean(PROJECT)

let inFlight = null

/**
 * Fetches once per page load and hands the same promise to every caller.
 * Resolves to {roundtables, posts, blogSettings}, or to nulls when anything goes wrong —
 * callers tell "nothing published" (empty arrays) from "could not ask" (null).
 */
export function fetchLive() {
  if (inFlight) return inFlight
  if (!configured || typeof fetch !== 'function') {
    inFlight = Promise.resolve({ roundtables: null, posts: null, blogSettings: undefined })
    return inFlight
  }

  const url =
    `https://${PROJECT}.apicdn.sanity.io/${API_VERSION}/data/query/${encodeURIComponent(DATASET)}` +
    `?query=${encodeURIComponent(LIVE)}`

  inFlight = (async () => {
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort(), TIMEOUT_MS)
    try {
      const res = await fetch(url, { signal: stop.signal, headers: { Accept: 'application/json' } })
      if (!res.ok) return { roundtables: null, posts: null, blogSettings: undefined }
      const body = await res.json()
      const out = body && body.result
      if (!out) return { roundtables: null, posts: null, blogSettings: undefined }
      return {
        roundtables: Array.isArray(out.roundtables) ? out.roundtables : null,
        posts: Array.isArray(out.posts) ? out.posts : null,
        /* A single object, or null when nobody has written the banner yet —
           which is a real answer, not a missing one. */
        blogSettings: out.blogSettings ?? null,
      }
    } catch {
      // Offline, aborted, blocked, malformed — all the same to the page.
      return { roundtables: null, posts: null, blogSettings: undefined }
    } finally {
      clearTimeout(timer)
    }
  })()

  return inFlight
}

/** Lets a test or a manual refresh ask again rather than reuse the first answer. */
export function resetLive() {
  inFlight = null
}
