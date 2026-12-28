/*
 * Blog post. Publishing one puts it on /blog and gives it a page at /blog/<slug>.
 */
import { PenLine } from 'lucide-react'

export default {
  name: 'post',
  title: 'Blog post',
  type: 'document',
  icon: PenLine,

  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (R) => R.required().max(120),
    },
    {
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      options: { source: 'title', maxLength: 70 },
      validation: (R) => R.required(),
      description: 'The post lives at /blog/<this>. Once it is shared, do not change it.',
    },
    {
      name: 'excerpt',
      title: 'Standfirst',
      type: 'text',
      rows: 3,
      validation: (R) => R.required().max(300),
      description: 'One or two sentences. Shown on the blog listing and as the Google description.',
    },
    {
      name: 'cover',
      title: 'Cover image',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', title: 'Describe this image', type: 'string' }],
      description: 'Landscape. Also used when the post is shared on LinkedIn or WhatsApp.',
    },
    {
      name: 'author',
      title: 'Author',
      type: 'object',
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
      initialValue: () => new Date().toISOString(),
      validation: (R) => R.required(),
      description: 'A date in the future keeps the post off the site until then, as long as the site rebuilds that day.',
    },
    {
      name: 'topics',
      title: 'Topics',
      type: 'array',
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
      validation: (R) => R.required(),
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Paragraph', value: 'normal' },
            { title: 'Heading', value: 'h2' },
            { title: 'Sub-heading', value: 'h3' },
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
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  { name: 'href', title: 'Address', type: 'url', validation: (R) => R.required() },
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
            { name: 'alt', title: 'Describe this image', type: 'string' },
            { name: 'caption', title: 'Caption', type: 'string' },
          ],
        },
      ],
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
