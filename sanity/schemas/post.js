/*
 * Blog post. Publishing one puts it on /blog and gives it a page at /blog/<slug>.
 *
 * Grouped so the writer meets the fields in the order they think about them:
 * write it, illustrate it, answer the obvious questions, decide what it should
 * sell, then tune how Google and LinkedIn see it. Everything outside Write is
 * optional and falls back to the real content, so a post written without
 * opening another tab is still complete and still correct.
 */
import { PenLine } from 'lucide-react'
import { bodyBlocks, textBlock, imageBlock, calloutBlock, tableBlock, videoBlock } from './blocks'
import { ctaFields } from './blogSettings'

export default {
  name: 'post',
  title: 'Blog post',
  type: 'document',
  icon: PenLine,

  groups: [
    { name: 'write', title: 'Write', default: true },
    { name: 'images', title: 'Images' },
    { name: 'faq', title: 'FAQ' },
    { name: 'promote', title: 'Call to action' },
    { name: 'seo', title: 'Search & sharing' },
  ],

  fields: [
    /* ---------------- write ---------------- */
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'write',
      validation: (R) => R.required().max(120),
      description: 'This is the page’s H1. There is only one per page, which is why the editors below start at H2.',
    },
    {
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'write',
      options: { source: 'title', maxLength: 70 },
      validation: (R) => R.required(),
      description: 'The post lives at /blog/<this>. Once it is shared, do not change it.',
    },
    {
      name: 'excerpt',
      title: 'Summary',
      type: 'text',
      rows: 2,
      group: 'write',
      validation: (R) => R.max(300),
      description:
        'One or two plain sentences. Used on the blog listing and as the Google description. Leave it empty and the opening of the introduction is used instead.',
    },
    {
      name: 'tldr',
      title: 'TL;DR box',
      type: 'text',
      rows: 3,
      group: 'write',
      description:
        'Optional. Printed in a box at the very top, above the introduction, for readers who want the answer before the argument.',
    },
    {
      /* The same editor as the Body, deliberately: a writer who learns the
         toolbar once knows it everywhere. */
      name: 'intro',
      title: 'Introduction',
      type: 'array',
      group: 'write',
      of: [textBlock, imageBlock, calloutBlock],
      description: 'Opens the post. Full formatting: headings, quotes, lists, links, bold and italic.',
    },
    {
      name: 'body',
      title: 'Body',
      type: 'array',
      group: 'write',
      validation: (R) => R.required(),
      of: bodyBlocks,
      description:
        'The post itself. Alongside text you can place an image, a callout box, a table and a YouTube video. Headings you use here build the contents list automatically.',
    },
    {
      name: 'author',
      title: 'Author',
      type: 'object',
      group: 'write',
      fields: [
        { name: 'name', title: 'Name', type: 'string' },
        { name: 'role', title: 'Job title', type: 'string' },
        {
          name: 'bio',
          title: 'One-line bio',
          type: 'text',
          rows: 2,
          description: 'Optional. Printed in the author box at the end of the post.',
        },
        { name: 'photo', title: 'Photo', type: 'image', options: { hotspot: true } },
      ],
      description: 'Without a photo the author box shows their initials, which looks deliberate rather than broken.',
    },
    {
      name: 'publishedAt',
      title: 'Publish date',
      type: 'datetime',
      group: 'write',
      initialValue: () => new Date().toISOString(),
      validation: (R) => R.required(),
      description: 'A date in the future keeps the post off the site until then, as long as the site rebuilds that day.',
    },
    {
      name: 'updatedAt',
      title: 'Last updated',
      type: 'datetime',
      group: 'write',
      description:
        'Optional. Set this when you revise a published post. It prints as "Updated <date>" and tells Google the piece is maintained.',
    },
    {
      name: 'showToc',
      title: 'Show the contents list',
      type: 'boolean',
      group: 'write',
      initialValue: true,
      description: 'Built automatically from the headings in the Body. It only appears when the post has at least two.',
    },

    /* ---------------- images ---------------- */
    {
      name: 'cover',
      title: 'Banner image',
      type: 'image',
      group: 'images',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          title: 'Describe this image',
          type: 'string',
          validation: (R) => R.required().warning('Without this the image is invisible to screen readers and to Google.'),
        },
      ],
      description: 'Landscape. Heads the post, sits on the blog listing, and is what LinkedIn and WhatsApp show.',
    },
    {
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      group: 'images',
      description:
        'Shown as a grid at the end of the post. For a picture that belongs beside a particular paragraph, place it in the Body instead.',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            {
              name: 'alt',
              title: 'Describe this image',
              type: 'string',
              validation: (R) => R.required().warning('Without this the image is invisible to screen readers and to Google.'),
            },
            { name: 'caption', title: 'Caption', type: 'string' },
          ],
        },
      ],
    },

    /* ---------------- faq ---------------- */
    {
      name: 'faq',
      title: 'Frequently asked questions',
      type: 'array',
      group: 'faq',
      description:
        'Shown at the end of the post, and given to Google as structured data so the answers can appear directly in search results. Leave empty for no FAQ.',
      of: [
        {
          type: 'object',
          name: 'qa',
          fields: [
            { name: 'question', title: 'Question', type: 'string', validation: (R) => R.required() },
            {
              name: 'answer',
              title: 'Answer',
              type: 'text',
              rows: 4,
              validation: (R) => R.required(),
              description: 'Plain text. Answer it fully in two or three sentences; Google ignores answers that only tease.',
            },
          ],
          preview: { select: { title: 'question', subtitle: 'answer' } },
        },
      ],
    },

    /* ---------------- promote ---------------- */
    {
      name: 'ctaMode',
      title: 'Banner at the foot of this post',
      type: 'string',
      group: 'promote',
      initialValue: 'default',
      options: {
        list: [
          { title: 'Use the shared banner from Blog settings', value: 'default' },
          { title: 'Write one just for this post', value: 'custom' },
          { title: 'No banner on this post', value: 'off' },
        ],
        layout: 'radio',
      },
      description: 'The shared banner is edited once under Blog settings and appears on every post that uses it.',
    },
    {
      name: 'cta',
      title: 'Banner for this post',
      type: 'object',
      group: 'promote',
      hidden: ({ parent }) => parent?.ctaMode !== 'custom',
      fields: ctaFields(),
      validation: (R) =>
        R.custom((v, ctx) => {
          if (ctx.parent?.ctaMode !== 'custom') return true
          if (!v?.heading || !v?.label || !v?.url) return 'Give the banner a heading, button text and an address.'
          return true
        }),
    },

    /* ---------------- seo ---------------- */
    {
      name: 'metaTitle',
      title: 'Meta title',
      type: 'string',
      group: 'seo',
      validation: (R) => R.max(60).warning('Google usually cuts the title around 60 characters.'),
      description: 'The blue line in Google. Leave empty to use the post title.',
    },
    {
      name: 'metaDescription',
      title: 'Meta description',
      type: 'text',
      rows: 3,
      group: 'seo',
      validation: (R) => R.max(160).warning('Google usually cuts the description around 160 characters.'),
      description: 'The grey text under the blue line. Leave empty to use the summary.',
    },
    {
      name: 'tags',
      title: 'Tags',
      type: 'array',
      group: 'seo',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description:
        'What the post is about, two or three words each. Press Enter after every one. These are published as article tags, which LinkedIn and Facebook read, and are given to Google as the article’s subject matter.',
    },
    {
      name: 'keywords',
      title: 'Meta keywords',
      type: 'array',
      group: 'seo',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description:
        'The old <meta keywords> tag. Worth saying plainly: Google has ignored it for years, and Tags above is the field that does something. This is here because it was asked for and it costs nothing.',
    },
    {
      name: 'canonicalUrl',
      title: 'Canonical URL',
      type: 'url',
      group: 'seo',
      description:
        'Only when this post also exists somewhere else, such as LinkedIn or a partner site. Point it at the original so the two do not compete in search. Leave empty otherwise.',
    },
    {
      name: 'noindex',
      title: 'Hide from Google',
      type: 'boolean',
      group: 'seo',
      initialValue: false,
      description: 'The post stays on the site and is reachable by link, but asks search engines not to list it.',
    },
  ],

  orderings: [{ title: 'Newest first', name: 'newest', by: [{ field: 'publishedAt', direction: 'desc' }] }],

  preview: {
    select: { title: 'title', date: 'publishedAt', author: 'author.name', media: 'cover' },
    prepare: ({ title, date, author, media }) => ({
      title,
      subtitle: [author, date ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null]
        .filter(Boolean)
        .join(' · '),
      media,
    }),
  },
}
