/*
 * The rich-text building blocks, defined once and shared.
 *
 * The Introduction and the Body are the same editor on purpose: a writer who
 * learns the toolbar in one place knows it in the other. Everything here is
 * also what the website can actually render — there is no style in this list
 * that comes out looking like plain text on the page.
 */
import { Info, Play, Table2 } from 'lucide-react'

/* Headings start at H2. The page title is the H1 and a page may only have one,
   so offering H1 here would let a post quietly break its own outline. */
const STYLES = [
  { title: 'Paragraph', value: 'normal' },
  { title: 'Heading (H2)', value: 'h2' },
  { title: 'Sub-heading (H3)', value: 'h3' },
  { title: 'Minor heading (H4)', value: 'h4' },
  { title: 'Quote', value: 'blockquote' },
]

const LISTS = [
  { title: 'Bullets', value: 'bullet' },
  { title: 'Numbers', value: 'number' },
]

/*
 * Sanity's own `url` type rejects mailto:, tel: and site-relative links, which
 * are all things a post legitimately needs, so the address is a string with a
 * rule of its own.
 */
const LINK = {
  name: 'link',
  title: 'Link',
  type: 'object',
  fields: [
    {
      name: 'href',
      title: 'Address',
      type: 'string',
      validation: (R) =>
        R.required().custom((v) =>
          !v || /^(https?:\/\/|mailto:|tel:|\/)/.test(v)
            ? true
            : 'Start with https://, mailto:, tel:, or / for a page on this site.',
        ),
      description: 'A full address, or start with / to link inside this site, such as /what-we-do/cxo-roundtables.',
    },
    { name: 'newTab', title: 'Open in a new tab', type: 'boolean', initialValue: false },
  ],
}

/** The text block: styles, lists, bold/italic/underline/code, and links. */
export const textBlock = {
  type: 'block',
  styles: STYLES,
  lists: LISTS,
  marks: {
    decorators: [
      { title: 'Bold', value: 'strong' },
      { title: 'Italic', value: 'em' },
      { title: 'Underline', value: 'underline' },
      { title: 'Code', value: 'code' },
    ],
    annotations: [LINK],
  },
}

/** An image placed in the flow of the writing, with its own caption. */
export const imageBlock = {
  type: 'image',
  options: { hotspot: true },
  fields: [
    {
      name: 'alt',
      title: 'Describe this image',
      type: 'string',
      description: 'Read aloud to people using a screen reader, and shown if the image fails to load.',
      validation: (R) => R.required().warning('Without this the image is invisible to screen readers and to Google.'),
    },
    { name: 'caption', title: 'Caption', type: 'string', description: 'Printed under the image.' },
  ],
}

/** A boxed aside: a key takeaway, a warning, a note to the reader. */
export const calloutBlock = {
  type: 'object',
  name: 'callout',
  title: 'Callout box',
  icon: Info,
  fields: [
    {
      name: 'tone',
      title: 'Kind',
      type: 'string',
      initialValue: 'note',
      options: {
        list: [
          { title: 'Note', value: 'note' },
          { title: 'Key takeaway', value: 'key' },
          { title: 'Watch out', value: 'warn' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    },
    { name: 'heading', title: 'Heading', type: 'string', description: 'Optional. Leave empty for a box with no label.' },
    {
      name: 'text',
      title: 'Text',
      type: 'array',
      of: [{ ...textBlock, styles: [{ title: 'Paragraph', value: 'normal' }], lists: LISTS }],
      validation: (R) => R.required(),
    },
  ],
  preview: {
    select: { heading: 'heading', tone: 'tone', text: 'text' },
    prepare: ({ heading, tone, text }) => ({
      title: heading || text?.[0]?.children?.[0]?.text || 'Callout',
      subtitle: { note: 'Note', key: 'Key takeaway', warn: 'Watch out' }[tone] || 'Callout',
    }),
  },
}

/** A comparison table. Rows are objects because Sanity has no array-of-arrays. */
export const tableBlock = {
  type: 'object',
  name: 'table',
  title: 'Table',
  icon: Table2,
  fields: [
    { name: 'caption', title: 'Caption', type: 'string', description: 'Optional. Printed above the table.' },
    {
      name: 'header',
      title: 'Column headings',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: 'Press Enter after each heading. Leave empty for a table with no heading row.',
    },
    {
      name: 'rows',
      title: 'Rows',
      type: 'array',
      validation: (R) => R.required().min(1),
      of: [
        {
          type: 'object',
          name: 'row',
          fields: [
            {
              name: 'cells',
              title: 'Cells',
              type: 'array',
              of: [{ type: 'string' }],
              options: { layout: 'tags' },
              description: 'One entry per column, left to right. Press Enter after each.',
            },
          ],
          preview: {
            select: { cells: 'cells' },
            prepare: ({ cells }) => ({ title: (cells || []).join('  ·  ') || 'Empty row' }),
          },
        },
      ],
    },
  ],
  preview: {
    select: { caption: 'caption', rows: 'rows' },
    prepare: ({ caption, rows }) => ({
      title: caption || 'Table',
      subtitle: `${(rows || []).length} row${(rows || []).length === 1 ? '' : 's'}`,
    }),
  },
}

/** A YouTube video placed in the writing. */
export const videoBlock = {
  type: 'object',
  name: 'video',
  title: 'YouTube video',
  icon: Play,
  fields: [
    {
      name: 'url',
      title: 'YouTube address',
      type: 'string',
      validation: (R) =>
        R.required().custom((v) =>
          !v || /(youtube\.com\/(watch\?v=|embed\/|shorts\/)|youtu\.be\/)[\w-]{6,}/.test(v)
            ? true
            : 'Paste the full YouTube address of the video.',
        ),
      description: 'Paste the address from the browser bar, or a youtu.be share link.',
    },
    { name: 'caption', title: 'Caption', type: 'string' },
  ],
  preview: {
    select: { url: 'url', caption: 'caption' },
    prepare: ({ url, caption }) => ({ title: caption || 'YouTube video', subtitle: url }),
  },
}

/** Everything a post's Body may contain. */
export const bodyBlocks = [textBlock, imageBlock, calloutBlock, tableBlock, videoBlock]
