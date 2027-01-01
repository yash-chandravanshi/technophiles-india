/*
 * Renders Sanity's Portable Text, the format the blog editor saves.
 *
 * Written by hand rather than pulling in @portabletext/react: the editor in
 * sanity/schemas/post.js only offers headings, quotes, lists, bold, italic,
 * links and images, so this is the whole of it, and it keeps the page bundle
 * free of another dependency.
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

function Block({ block, lead }) {
  if (block._type === 'image') {
    if (!block.url) return null
    return (
      <figure className="my-12">
        <img src={block.url} alt={block.alt || ''} loading="lazy" className="w-full rounded-xl" />
        {block.caption && <figcaption className="eyebrow mt-3 text-muted">{block.caption}</figcaption>}
      </figure>
    )
  }
  if (block._type !== 'block') return null

  switch (block.style) {
    /* A hairline above each H2 reads as a printed section break, and keeps to
       the "hairlines come first" rule in DESIGN.md. */
    case 'h2':
      return (
        <h2 className="mt-14 border-t border-line pt-8 text-3xl text-ink first:mt-0 first:border-0 first:pt-0 lg:text-4xl">
          <Line block={block} />
        </h2>
      )
    case 'h3':
      return <h3 className="mt-10 text-2xl text-ink"><Line block={block} /></h3>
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

/** The first body paragraph, which gets the standfirst treatment. */
const isOpener = (b) =>
  b?._type === 'block' && !b.style?.startsWith('h') && b.style !== 'blockquote' && !b.listItem &&
  (b.children || []).some((c) => c.text?.trim())

export function PortableText({ value, className }) {
  if (!Array.isArray(value) || value.length === 0) return null
  const groups = group(value)
  const leadKey = groups.find((g) => g.block && isOpener(g.block))?.block?._key

  return (
    <div className={cx('max-w-[65ch]', className)}>
      {groups.map((g, i) =>
        g.list ? (
          <ListBlock key={i} kind={g.list} items={g.items} />
        ) : (
          <Block key={g.block._key || i} block={g.block} lead={!!leadKey && g.block._key === leadKey} />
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
