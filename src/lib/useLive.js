/*
 * The React side of the live refresh (see live.js for the fetch itself).
 *
 * A page calls useLiveContent(), renders what it was built with straight away,
 * and re-renders once Sanity answers. Nothing blocks on the network: the first
 * paint is always the prerendered HTML.
 */
import { useEffect, useState } from 'react'
import { configured, fetchLive } from './live'
import { shapeBlogSettings, shapePosts, shapeRoundtables } from '../data/remote'

/* off      — no project id in the build, so there is nothing to ask
   loading  — the request is out; keep showing built-in content
   ready    — answered; `roundtables` and `posts` are current
   failed   — could not ask or could not parse; built-in content stands */
const OFF = { status: 'off', roundtables: null, posts: null, blogSettings: null }
const LOADING = { status: 'loading', roundtables: null, posts: null, blogSettings: null }
const FAILED = { status: 'failed', roundtables: null, posts: null, blogSettings: null }

export function useLiveContent() {
  const [state, setState] = useState(configured ? LOADING : OFF)

  useEffect(() => {
    if (!configured) return undefined
    let alive = true
    fetchLive().then(({ roundtables, posts, blogSettings }) => {
      if (!alive) return
      if (roundtables === null && posts === null) {
        setState(FAILED)
        return
      }
      setState({
        status: 'ready',
        roundtables: roundtables ? shapeRoundtables(roundtables) : null,
        posts: posts ? shapePosts(posts) : null,
        /* undefined means the field was absent; null is a real "no banner",
           so only an absent value falls back to what the build knew. */
        blogSettings: blogSettings === undefined ? null : shapeBlogSettings(blogSettings),
      })
    })
    return () => {
      alive = false
    }
  }, [])

  return state
}

/**
 * True while a page that found nothing in its built-in content should wait
 * rather than show a 404: the answer may still be on its way.
 */
export const stillWaiting = (state) => state.status === 'loading'
