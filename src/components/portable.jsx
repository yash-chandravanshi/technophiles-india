/*
 * Renders Sanity's Portable Text, the format the blog editor saves.
 *
 * Written by hand rather than pulling in @portabletext/react: the editor in
 * sanity/schemas/blocks.js offers a known, finite set of blocks, so this is
 * the whole of it, and it keeps the page bundle free of another dependency.
 *
 * Every block type the schema can produce is handled here. If a new one is
 * added there and forgotten here it renders as nothing, so the two files are
 * meant to be edited together.
 */
import { cx } from './ui'

/* ---- inline marks: bold, italic, links ---- */
function Span({ block, span }) {
  let node = span.text
  for (const mark of span.marks || []) {
    const def = (block.markDefs || []).find((d) => d._key === mark)
    if (def?._type === 'link') {
      node = (
        <a
          key={mark}
          href={def.href}
          {...(def.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="font-medium text-brand underline underline-offset-4"
        >
          {node}
        </a>
      )
    } else if (mark === 'strong') {
      node = <strong key={mark} className="font-semibold text-ink">{node}</strong>
    } else if (mark === 'em') {
      node = <em key={mark}>{node}</em>
    } else if (mark === 'underline') {
      node = <span key={mark} className="underline underline-offset-4">{node}</span>
    } else if (mark === 'code') {
      node = (
        <code key={mark} className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
          {node}
        </code>
      )
    }
  }
  return <>{node}</>
}

const Line = ({ block }) => (
  <>
    {(block.children || []).map((span) => (
      <Span key={span._key} block={block} span={span} />
    ))}
  </>
)

/* ------------------------------------------------------------------ *
 * Headings: shared with the contents list
 * ------------------------------------------------------------------ */

/** The plain text of a block, with no marks. */
export const blockText = (block) =>
  (block?.children || [])
    .map((c) => c?.text || '')
    .join('')
    .trim()

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60)

/**
 * The H2s and H3s of a rich-text field, each with the id its heading will
 * carry on the page.
 *
 * The contents list and the headings themselves are numbered by the same
 * function on purpose: two separate slugifiers would eventually disagree and
 * the jump links would quietly stop working.
 */
export function headingsAcross(fields) {
  const seen = new Map()
  const out = []
  for (const blocks of fields) {
    if (!Array.isArray(blocks)) continue
    for (const b of blocks) {
      if (b?._type !== 'block' || (b.style !== 'h2' && b.style !== 'h3')) continue
      const text = blockText(b)
      if (!text) continue
      const base = slugify(text) || 'section'
      /* Two sections can legitimately share a name ("Cost", "Cost"), and two
         elements may not share an id, so the second one is suffixed. */
      const n = (seen.get(base) || 0) + 1
      seen.set(base, n)
      out.push({ id: n === 1 ? base : `${base}-${n}`, text, level: b.style === 'h2' ? 2 : 3, key: b._key })
    }
  }
  return out
}

/** The headings of one field. */
export const headingsOf = (blocks) => headingsAcross([blocks])

/** Block key to heading id, for passing one numbering across several fields. */
export const headingIds = (fields) => new Map(headingsAcross(fields).map((h) => [h.key, h.id]))

/* ---- consecutive list items have to be gathered into one <ul> ---- */
function group(blocks) {
  const out = []
  for (const b of blocks) {
    const prev = out[out.length - 1]
    if (b._type === 'block' && b.listItem) {
      if (prev?.list === b.listItem) prev.items.push(b)
      else out.push({ list: b.listItem, items: [b] })
    } else {
      out.push({ block: b })
    }
  }
  return out
}

/* ------------------------------------------------------------------ *
 * The non-text blocks
 * ------------------------------------------------------------------ */

const TONES = {
  note: { label: 'Note', bar: 'border-l-line', bg: 'bg-surface' },
  key: { label: 'Key takeaway', bar: 'border-l-cobalt', bg: 'bg-surface' },
  warn: { label: 'Watch out', bar: 'border-l-volt', bg: 'bg-raised' },
}

function Callout({ block }) {
  const tone = TONES[block.tone] || TONES.note
  return (
    <aside className={cx('my-10 rounded-xl border border-line border-l-4 p-6 lg:p-7', tone.bar, tone.bg)}>
      <p className="eyebrow text-muted">{block.heading || tone.label}</p>
      <div className="mt-3 space-y-3 text-ink [&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4">
        {(block.text || []).map((b, i) =>
          b._type === 'block' && blockText(b) ? (
            <p key={b._key || i}>
              <Line block={b} />
            </p>
          ) : null,
        )}
      </div>
    </aside>
  )
}

/* Tables scroll sideways rather than squeeze: a four-column table crushed into
   320px is unreadable, and a reader can always swipe. */
function TableBlock({ block }) {
  const header = (block.header || []).filter(Boolean)
  const rows = (block.rows || []).map((r) => r?.cells || []).filter((c) => c.length)
  if (!rows.length) return null
  return (
    <figure className="my-10">
      {block.caption && <figcaption className="eyebrow mb-3 text-muted">{block.caption}</figcaption>}
      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[32rem] border-collapse text-left text-base">
          {header.length > 0 && (
            <thead>
              <tr className="border-y border-line">
                {header.map((h, i) => (
                  <th key={i} scope="col" className="py-3 pr-5 font-medium text-ink last:pr-0">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((cells, i) => (
              <tr key={i} className="border-b border-line">
                {cells.map((c, j) => (
                  <td key={j} className="py-3 pr-5 align-top text-muted last:pr-0">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

/** The video id out of any of the addresses YouTube hands people. */
const youtubeId = (url) => {
  const m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/)
  return m ? m[1] : null
}

function Video({ block }) {
  const id = youtubeId(block.url)
  if (!id) return null
  return (
    <figure className="my-10">
      <div className="aspect-video overflow-hidden rounded-xl bg-surface">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={block.caption || 'Video'}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="size-full border-0"
        />
      </div>
      {block.caption && <figcaption className="eyebrow mt-3 text-muted">{block.caption}</figcaption>}
    </figure>
  )
}

/* ------------------------------------------------------------------ */

function Block({ block, lead, id }) {
  if (block._type === 'image') {
    if (!block.url) return null
    return (
      <figure className="my-12">
        <img src={block.url} alt={block.alt || ''} loading="lazy" className="w-full rounded-xl" />
        {block.caption && <figcaption className="eyebrow mt-3 text-muted">{block.caption}</figcaption>}
      </figure>
    )
  }
  if (block._type === 'callout') return <Callout block={block} />
  if (block._type === 'table') return <TableBlock block={block} />
  if (block._type === 'video') return <Video block={block} />
  if (block._type !== 'block') return null

  switch (block.style) {
    /* A hairline above each H2 reads as a printed section break, and keeps to
       the "hairlines come first" rule in DESIGN.md. scroll-mt clears the fixed
       header when a contents link jumps here. */
    case 'h2':
      return (
        <h2
          id={id}
          className="mt-14 scroll-mt-28 border-t border-line pt-8 text-3xl text-ink first:mt-0 first:border-0 first:pt-0 lg:text-4xl"
        >
          <Line block={block} />
        </h2>
      )
    case 'h3':
      return (
        <h3 id={id} className="mt-10 scroll-mt-28 text-2xl text-ink">
          <Line block={block} />
        </h3>
      )
    case 'h4':
      return <h4 className="mt-8 text-xl font-medium text-ink"><Line block={block} /></h4>
    case 'blockquote':
      return (
        <blockquote className="my-10 border-l-2 border-cobalt pl-6 font-display text-2xl text-ink lg:text-3xl">
          <Line block={block} />
        </blockquote>
      )
    default: {
      // Sanity emits an empty block for a blank line; nothing to render.
      const empty = (block.children || []).every((c) => !c.text?.trim())
      if (empty) return null
      /* Body copy is ink, not muted: muted is for metadata, and a whole
         article set in it reads washed out. The opening paragraph carries a
         step up in size, the way a standfirst does in print. */
      return (
        <p className={cx(lead ? 'text-xl text-ink lg:text-2xl' : 'mt-6 text-lg text-ink')}>
          <Line block={block} />
        </p>
      )
    }
  }
}

/** The first paragraph, which gets the standfirst treatment. */
const isOpener = (b) =>
  b?._type === 'block' && !b.style?.startsWith('h') && b.style !== 'blockquote' && !b.listItem &&
  (b.children || []).some((c) => c.text?.trim())

/**
 * @param ids Optional block-key-to-id map, when several fields share one
 *   heading numbering. Omitted, the field numbers itself.
 * @param standfirst Whether the first paragraph is set large. The post page
 *   turns it off for the body when an introduction already opens the piece,
 *   so the reader does not meet two standfirsts in a row.
 */
export function PortableText({ value, className, standfirst = true, ids: given }) {
  if (!Array.isArray(value) || value.length === 0) return null
  const groups = group(value)
  const leadKey = standfirst ? groups.find((g) => g.block && isOpener(g.block))?.block?._key : null
  /* A post numbers its introduction and its body together, so it passes one
     map in. Anything else rendering a lone field numbers itself. */
  const ids = given || headingIds([value])

  return (
    <div className={cx('max-w-[65ch]', className)}>
      {groups.map((g, i) =>
        g.list ? (
          <ListBlock key={i} kind={g.list} items={g.items} />
        ) : (
          <Block
            key={g.block._key || i}
            block={g.block}
            lead={!!leadKey && g.block._key === leadKey}
            id={ids.get(g.block._key)}
          />
        ),
      )}
    </div>
  )
}

function ListBlock({ kind, items }) {
  const L = kind === 'number' ? 'ol' : 'ul'
  return (
    <L
      className={cx(
        'mt-6 space-y-2.5 pl-6 text-lg text-ink marker:text-brand',
        kind === 'number' ? 'list-decimal' : 'list-disc',
      )}
    >
      {items.map((b) => (
        <li key={b._key}>
          <Line block={b} />
        </li>
      ))}
    </L>
  )
}
