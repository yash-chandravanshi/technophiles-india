import { getEvent } from '../data/events'
import { BrandSymbol } from './brand'
import { cx } from './ui'

/**
 * Our own thumbnail for a press article: a photo from the event it covers, washed in cobalt,
 * with the publication and event name set in the brand type. Not the publisher's artwork.
 */
export function ArticleThumb({ m, size = 'lg', className }) {
  const e = m.event ? getEvent(m.event) : null
  const photo = e && (e.gallery[0] || e.hero || e.image)
  const lg = size === 'lg'
  return (
    <div className={cx('relative isolate overflow-hidden bg-cobalt text-white', lg ? 'rounded-xl' : 'rounded-lg', className?.includes('aspect-') ? '' : lg ? 'aspect-[16/9]' : 'aspect-[4/3]', className)} aria-hidden="true">
      {photo && <img src={photo} alt="" loading="lazy" decoding="async" className="ph-img absolute inset-0 -z-10 size-full object-cover opacity-45 mix-blend-luminosity" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-cobalt via-cobalt/70 to-cobalt/10" />
      <div className={cx('flex h-full flex-col justify-between', lg ? 'p-6 sm:p-8' : 'p-3')}>
        <p className={cx('eyebrow inline-flex items-center gap-2', lg ? '' : 'text-[0.6rem]')}>
          <BrandSymbol className={cx('w-auto text-white', lg ? 'h-5' : 'h-3.5')} />
          {lg && 'Technophiles India in the news'}
        </p>
        <div>
          <p className={cx('inline-block rounded-sm bg-volt font-mono font-medium uppercase tracking-wider text-night', lg ? 'px-2 py-1 text-xs' : 'max-w-full truncate px-1 py-0.5 text-[0.55rem]')}>{m.publication}</p>
          {e && <p className={cx('condensed leading-none text-white', lg ? 'mt-2 text-4xl sm:text-6xl' : 'mt-1.5 line-clamp-2 text-base')}>{e.title}</p>}
        </div>
      </div>
    </div>
  )
}
