import { ArrowUpRight, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { IS_PREVIEW } from '../lib/router'
import { track } from '../lib/analytics'
import { SITE } from '../data/site'
import { cx } from './ui'
import { videoThumb, episodeThumb, asset } from '../data/media'

const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`

/**
 * Lightweight YouTube embed: shows the thumbnail and loads the player only on click
 * (fast pages, no third-party cookies until play). In the claude.ai preview, embeds are
 * blocked, so it links out to YouTube instead.
 */
export function YouTube({ id, title, className, priority, poster }) {
  const [playing, setPlaying] = useState(false)
  const frame = cx('relative aspect-video overflow-hidden rounded-lg bg-night', className)

  const thumb = (
    <>
      <img src={poster || videoThumb(id)} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" width="640" height="360" className="ph-img absolute inset-0 size-full object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" aria-hidden="true" />
      <PlayBadge />
    </>
  )

  // The claude.ai preview blocks embedded players, so the video opens on YouTube.
  if (IS_PREVIEW) {
    return (
      <a href={watchUrl(id)} target="_blank" rel="noopener noreferrer" className={cx(frame, 'group block')} aria-label={`Watch on YouTube: ${title}`}>
        {thumb}
      </a>
    )
  }

  if (playing) {
    return (
      <div className={frame}>
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  return (
    <button type="button" onClick={() => { setPlaying(true); track('video_play', { video_id: id, video_title: title }) }} className={cx(frame, 'group block w-full')} aria-label={`Play video: ${title}`}>
      {thumb}
    </button>
  )
}

function PlayBadge() {
  return (
    <span className="absolute left-1/2 top-1/2 z-10 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-volt text-night shadow-card transition-transform duration-150 group-hover:scale-105">
      <Play className="ml-1 size-6 fill-current" aria-hidden="true" />
    </span>
  )
}

/** Episode thumbnail: the episode's YouTube frame, saved with the site. */
export function EpisodeThumb({ ep }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-night">
      <img src={episodeThumb(ep)} alt="" loading="lazy" decoding="async" width="640" height="360" className="ph-img absolute inset-0 size-full object-cover" />
    </div>
  )
}

export function WatchLink({ id, children = 'Watch on YouTube', light }) {
  return (
    <a href={watchUrl(id)} target="_blank" rel="noopener noreferrer" className={cx('inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline', light ? 'text-white' : 'text-brand')}>
      {children}
      <ArrowUpRight className="size-4" aria-hidden="true" />
    </a>
  )
}

/**
 * Hero "stage screen": the event reel plays in a wide panel, like the LED wall behind a keynote.
 * Content, not decoration: it has a pause control and does not autoplay for visitors who
 * prefer reduced motion. Shows a labelled placeholder until the video files are added.
 */
export function HeroVideo() {
  const ref = useRef(null)
  const [paused, setPaused] = useState(false)
  const [src, setSrc] = useState(null)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)').matches
    setSrc(asset(mobile ? SITE.heroVideo.mobile : SITE.heroVideo.desktop))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true)
  }, [])

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (paused) v.pause()
    else v.play().catch(() => setPaused(true))
  }, [paused, src])

  // The stage loop is the reel from the current site; the label opens the latest event highlights.
  const label = (
    <a href={watchUrl('mKrD-GhjaAU')} target="_blank" rel="noopener noreferrer" className="eyebrow absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-night/70 px-3 py-1.5 text-white hover:bg-night sm:left-6 sm:top-6">
      <span className="size-2 rounded-full bg-volt" aria-hidden="true" />
      Watch event highlights
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </a>
  )

  return (
    <div className="absolute inset-0 bg-night">
      {src && (
        <video
          ref={ref}
          className="absolute inset-0 size-full object-cover"
          src={src}
          poster={asset(SITE.heroVideo.poster)}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      )}
      {label}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="absolute bottom-4 right-4 z-10 inline-flex h-11 items-center gap-2 rounded-full bg-night/70 px-4 text-sm text-white hover:bg-night sm:bottom-6 sm:right-6"
        aria-label={paused ? 'Play highlights video' : 'Pause highlights video'}
      >
        {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
        {paused ? 'Play' : 'Pause'}
      </button>
    </div>
  )
}

export function MapEmbed({ className }) {
  const q = encodeURIComponent(SITE.mapQuery)
  const open = `https://www.google.com/maps/search/?api=1&query=${q}`
  if (IS_PREVIEW) {
    return (
      <a href={open} target="_blank" rel="noopener noreferrer" className={cx('ph ph-warm group relative block overflow-hidden rounded-lg', className)} aria-label="Open our office location in Google Maps">
        <div className="ph-fill" aria-hidden="true" />
        <span className="absolute inset-0 grid place-items-center p-6 text-center">
          <span>
            <span className="block font-display text-2xl text-brand">Andheri West, Mumbai</span>
            <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand">Open in Google Maps <ArrowUpRight className="size-4" aria-hidden="true" /></span>
            <span className="mt-3 block text-xs text-muted">The interactive map loads on the live site.</span>
          </span>
        </span>
      </a>
    )
  }
  return (
    <div className={cx('overflow-hidden rounded-lg border border-line', className)}>
      <iframe
        title="Technophiles India office on Google Maps"
        src={`https://www.google.com/maps?q=${q}&output=embed`}
        className="size-full"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  )
}
