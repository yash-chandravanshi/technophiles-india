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

function Block({ block }) {
  if (block._type === 'image') {
    if (!block.url) return null
    return (
      <figure className="my-10">
        <img src={block.url} alt={block.alt || ''} loading="lazy" className="w-full rounded-lg" />
        {block.caption && <figcaption className="mt-3 text-sm text-muted">{block.caption}</figcaption>}
      </figure>
    )
  }
  if (block._type !== 'block') return null

  switch (block.style) {
    case 'h2':
      return <h2 className="mt-12 text-3xl text-ink lg:text-4xl"><Line block={block} /></h2>
    case 'h3':
      return <h3 className="mt-10 text-2xl text-ink"><Line block={block} /></h3>
    case 'blockquote':
      return (
        <blockquote className="my-8 border-l-2 border-cobalt pl-6 text-xl text-ink">
          <Line block={block} />
        </blockquote>
      )
    default: {
      // Sanity emits an empty block for a blank line; nothing to render.
      const empty = (block.children || []).every((c) => !c.text?.trim())
      if (empty) return null
      return <p className="mt-6 text-lg text-muted"><Line block={block} /></p>
    }
  }
}

export function PortableText({ value, className }) {
  if (!Array.isArray(value) || value.length === 0) return null
  return (
    <div className={cx('max-w-[68ch]', className)}>
      {group(value).map((g, i) =>
        g.list ? (
          <ListBlock key={i} kind={g.list} items={g.items} />
        ) : (
          <Block key={g.block._key || i} block={g.block} />
        ),
      )}
    </div>
  )
}

function ListBlock({ kind, items }) {
  const L = kind === 'number' ? 'ol' : 'ul'
  return (
    <L className={cx('mt-6 space-y-2 pl-6 text-lg text-muted', kind === 'number' ? 'list-decimal' : 'list-disc')}>
      {items.map((b) => (
        <li key={b._key}>
          <Line block={b} />
        </li>
      ))}
    </L>
  )
}
