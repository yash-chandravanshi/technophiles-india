/*
 * Blog post. Publishing one puts it on /blog and gives it a page at /blog/<slug>.
 *
 * Grouped so the writer meets the fields in the order they think about them:
 * write it, illustrate it, answer the obvious questions, then tune how Google
 * and LinkedIn see it. Every SEO field is optional and falls back to the real
 * content, so a post written without opening that tab is still correct.
 */
import { PenLine } from 'lucide-react'

export default {
  name: 'post',
  title: 'Blog post',
  type: 'document',
  icon: PenLine,

  groups: [
    { name: 'write', title: 'Write', default: true },
    { name: 'images', title: 'Images' },
    { name: 'faq', title: 'FAQ' },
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
      description: 'This is the page’s H1. There is only one per page, so the body has no H1 of its own.',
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
      title: 'Introduction',
      type: 'text',
      rows: 3,
      group: 'write',
      validation: (R) => R.required().max(300),
      description:
        'One or two sentences. Opens the post, sits on the blog listing, and is the Google description unless you write a different one under Search & sharing.',
    },
    {
      name: 'author',
      title: 'Author',
      type: 'object',
      group: 'write',
      fields: [
        { name: 'name', title: 'Name', type: 'string' },
        { name: 'role', title: 'Job title', type: 'string' },
        { name: 'photo', title: 'Photo', type: 'image', options: { hotspot: true } },
      ],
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
      name: 'topics',
      title: 'Topics',
      type: 'array',
      group: 'write',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'DevOps & Platform', value: 'devops' },
          { title: 'CIO & IT Leadership', value: 'cio' },
          { title: 'CISO & Security', value: 'ciso' },
          { title: 'AI & Data', value: 'ai' },
          { title: 'GCC Leadership', value: 'gcc' },
        ],
      },
    },
    {
      name: 'body',
      title: 'The post',
      type: 'array',
      group: 'write',
      validation: (R) => R.required(),
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Paragraph', value: 'normal' },
            { title: 'Heading (H2)', value: 'h2' },
            { title: 'Sub-heading (H3)', value: 'h3' },
            { title: 'Minor heading (H4)', value: 'h4' },
            { title: 'Quote', value: 'blockquote' },
          ],
          lists: [
            { title: 'Bullets', value: 'bullet' },
            { title: 'Numbers', value: 'number' },
          ],
          marks: {
            decorators: [
              { title: 'Bold', value: 'strong' },
              { title: 'Italic', value: 'em' },
              { title: 'Underline', value: 'underline' },
              { title: 'Code', value: 'code' },
            ],
            annotations: [
              {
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
              },
            ],
          },
        },
        {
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
        },
      ],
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
      description: 'Shown as a grid at the end of the post. Leave empty for no gallery.',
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
      description: 'The grey text under the blue line. Leave empty to use the introduction.',
    },
    {
      name: 'keywords',
      title: 'Keywords',
      type: 'array',
      group: 'seo',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description:
        'Press Enter after each. Worth saying plainly: Google has ignored this tag for years. It is here because it is asked for, and it costs nothing. What actually ranks a post is the title, the headings and the writing.',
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
