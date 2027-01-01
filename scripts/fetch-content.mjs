/*
 * Pulls live content into the build.
 *
 *   Sanity   roundtables, blog posts, Silicon Voices episode details
 *   YouTube  the Silicon Voices playlist
 *
 * Runs before vite build and writes src/data/_remote.json, which the site
 * imports. Nothing here reaches the browser: the API key and the project id
 * stay on the build machine.
 *
 * It never fails the build. With no credentials configured it writes an empty
 * file and the site builds from src/data/*.js exactly as before, so a missing
 * or expired key degrades to the last hand-written content instead of a broken
 * deploy. Every outcome is printed, so the build log says what happened.
 */
import fs from 'node:fs'
import path from 'node:path'
import { loadEnv, ROOT as root } from './lib/env.mjs'
import { BLOG_SETTINGS, EPISODES, POSTS, ROUNDTABLES } from '../src/data/groq.js'

/* Vite reads .env files for the browser bundle; this script is plain Node and
   has to read them itself, or it reports "not configured" with the answer
   sitting in a file beside it. */
const envFiles = loadEnv()
const OUT = path.join(root, 'src', 'data', '_remote.json')

const SANITY_PROJECT = process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID || ''
const SANITY_DATASET = process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || 'production'
const YT_KEY = process.env.YOUTUBE_API_KEY || ''
const YT_PLAYLIST = process.env.YOUTUBE_PLAYLIST_ID || ''

const empty = { roundtables: [], posts: [], episodes: [], blogSettings: null, fetchedAt: null, sources: [] }

/* Say which file was read and what is missing from it, rather than naming a
   variable and leaving the reader to guess where it should live. */
function hint(what) {
  return envFiles.length
    ? `            no ${what} in ${envFiles.join(' or ')}`
    : `            create .env.local in this folder and put ${what} in it`
}

/* ------------------------------------------------------------------ */

async function getJSON(url, what) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`${what}: HTTP ${res.status} ${body.slice(0, 200)}`)
  }
  return res.json()
}

/* ---------------------------- Sanity ------------------------------- */

/*
 * Published documents only. Sanity keeps an unpublished edit as a separate
 * "drafts.*" document, and on the free plan the dataset is public, so without
 * the path() filter a draft would be fetched and put on the live site the next
 * time it built. Publish is what should make something public, nothing else.
 */
/*
 * The queries live in src/data/groq.js, shared with the browser.
 *
 * They used to be duplicated here, and the two copies drifted: a field added
 * for the live page was missing at build time, so the same roundtable looked
 * different depending on whether the page had been rebuilt. One definition
 * makes that impossible.
 */
const GROQ = { roundtables: ROUNDTABLES, posts: POSTS, episodes: EPISODES, blogSettings: BLOG_SETTINGS }

async function fromSanity() {
  if (!SANITY_PROJECT) {
    console.log('  Sanity    not configured — using src/data/*.js')
    console.log(hint('VITE_SANITY_PROJECT_ID'))
    return null
  }
  const base = `https://${SANITY_PROJECT}.apicdn.sanity.io/v2024-01-01/data/query/${encodeURIComponent(SANITY_DATASET)}`
  const out = {}
  for (const [key, query] of Object.entries(GROQ)) {
    const { result } = await getJSON(`${base}?query=${encodeURIComponent(query)}`, `Sanity ${key}`)
    out[key] = result || []
  }
  console.log(
    `  Sanity    ${out.roundtables.length} roundtables, ${out.posts.length} posts, ${out.episodes.length} episode details`,
  )
  return out
}

/* ---------------------------- YouTube ------------------------------ */

const DEAD = new Set(['Private video', 'Deleted video'])

/*
 * Works out the playlist to read from whatever was put in the env var.
 *
 * People reach for the address bar, so YOUTUBE_PLAYLIST_ID gets a channel URL
 * at least as often as a playlist id. Rather than fail with "404 playlist not
 * found", accept any of these and resolve it:
 *
 *   PLxxxx / UUxxxx           a playlist id, used as is
 *   ...playlist?list=PLxxxx   a playlist link
 *   UCxxxx                    a channel id  -> that channel's uploads
 *   @handle or a channel URL  -> that channel's uploads
 *
 * A channel resolves to its "uploads" playlist, which is every public video on
 * it. That is right when the channel is the show. If the channel carries other
 * content too, make a playlist on YouTube and use its id instead.
 */
async function resolvePlaylist(input, key) {
  const raw = String(input).trim()

  const inUrl = raw.match(/[?&]list=([A-Za-z0-9_-]+)/)
  if (inUrl) return { id: inUrl[1], how: 'playlist link' }

  if (/^(PL|UU|LL|FL|OL)[A-Za-z0-9_-]{10,}$/.test(raw)) return { id: raw, how: 'playlist id' }

  // a channel id is one letter away from its uploads playlist
  const chanId = raw.match(/\/channel\/(UC[A-Za-z0-9_-]{20,})/) || raw.match(/^(UC[A-Za-z0-9_-]{20,})$/)
  if (chanId) return { id: 'UU' + chanId[1].slice(2), how: 'channel id' }

  const handle =
    (raw.match(/youtube\.com\/@([A-Za-z0-9._-]+)/) || [])[1] ||
    (raw.match(/^@([A-Za-z0-9._-]+)$/) || [])[1] ||
    (raw.match(/youtube\.com\/(?:c|user)\/([A-Za-z0-9._-]+)/) || [])[1]

  if (handle) {
    const data = await getJSON(
      'https://www.googleapis.com/youtube/v3/channels' +
        `?part=contentDetails&forHandle=${encodeURIComponent(handle)}&key=${encodeURIComponent(key)}`,
      'YouTube channel lookup',
    )
    const uploads = data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads
    if (uploads) return { id: uploads, how: `@${handle}` }
    throw new Error(`YouTube: no channel found for @${handle}`)
  }

  throw new Error(
    `YOUTUBE_PLAYLIST_ID is not a playlist or a channel: "${raw.slice(0, 60)}". ` +
      'Use a playlist id (PL… or UU…), a playlist link, or a channel link.',
  )
}

async function fromYouTube() {
  if (!YT_KEY || !YT_PLAYLIST) {
    console.log('  YouTube   not configured — using src/data/content.js')
    console.log(hint('YOUTUBE_API_KEY and YOUTUBE_PLAYLIST_ID'))
    return null
  }
  const { id: playlistId, how } = await resolvePlaylist(YT_PLAYLIST, YT_KEY)
  if (how !== 'playlist id') console.log(`  YouTube   resolved ${how} to playlist ${playlistId}`)

  const items = []
  let pageToken = ''
  do {
    const url =
      'https://www.googleapis.com/youtube/v3/playlistItems' +
      `?part=snippet,contentDetails&maxResults=50&playlistId=${encodeURIComponent(playlistId)}` +
      `&key=${encodeURIComponent(YT_KEY)}${pageToken ? `&pageToken=${pageToken}` : ''}`
    const data = await getJSON(url, 'YouTube playlist')
    for (const it of data.items || []) {
      const s = it.snippet || {}
      const id = it.contentDetails?.videoId
      if (!id || DEAD.has(s.title)) continue
      const thumbs = s.thumbnails || {}
      items.push({
        id,
        title: (s.title || '').trim(),
        description: (s.description || '').trim(),
        thumb: (thumbs.maxres || thumbs.standard || thumbs.high || thumbs.medium || thumbs.default || {}).url || null,
        publishedAt: it.contentDetails?.videoPublishedAt || s.publishedAt || null,
      })
    }
    pageToken = data.nextPageToken || ''
  } while (pageToken)

  items.sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')))
  console.log(`  YouTube   ${items.length} videos in the playlist`)
  return items
}

/* ----------------------------- merge -------------------------------- */

/** YouTube supplies the video; Sanity supplies the guest. Neither is required. */
function mergeEpisodes(videos, details) {
  if (!videos) return []
  const by = new Map((details || []).map((d) => [d.videoId, d]))
  return videos
    .map((v) => {
      const d = by.get(v.id) || {}
      if (d.hidden) return null
      return {
        id: v.id,
        title: d.titleOverride || v.title,
        description: v.description,
        thumb: v.thumb,
        publishedAt: v.publishedAt,
        guest: d.guest || null,
        role: d.role || null,
        topic: d.topic || null,
      }
    })
    .filter(Boolean)
}

/* ------------------------------ run --------------------------------- */

const result = { ...empty }
const problems = []

console.log('Fetching live content')

try {
  const s = await fromSanity()
  if (s) {
    result.roundtables = s.roundtables
    result.posts = s.posts
    /* A single document, not a list: null is a real answer here, meaning
       nobody has written the shared blog banner yet. */
    result.blogSettings = Array.isArray(s.blogSettings) ? s.blogSettings[0] || null : s.blogSettings || null
    result.sources.push('sanity')
    var episodeDetails = s.episodes
  }
} catch (err) {
  problems.push(String(err.message || err))
}

try {
  const videos = await fromYouTube()
  if (videos) {
    result.episodes = mergeEpisodes(videos, typeof episodeDetails !== 'undefined' ? episodeDetails : [])
    result.sources.push('youtube')
    const named = result.episodes.filter((e) => e.guest).length
    if (result.episodes.length && named < result.episodes.length) {
      console.log(
        `  note      ${result.episodes.length - named} of ${result.episodes.length} episodes have no guest name yet. ` +
          'Add an "Episode details" entry in /admin for each.',
      )
    }
  }
} catch (err) {
  problems.push(String(err.message || err))
}

if (problems.length) {
  console.warn('\n  Could not fetch everything. The build continues with the content already in src/data/.')
  for (const p of problems) console.warn(`  ! ${p}`)
  console.warn('')
}

result.fetchedAt = result.sources.length ? new Date().toISOString() : null

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(result, null, 1))

console.log(
  result.sources.length
    ? `  wrote     src/data/_remote.json from ${result.sources.join(' + ')}\n`
    : '  wrote     src/data/_remote.json (empty — site builds from its own files)\n',
)
