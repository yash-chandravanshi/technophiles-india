/*
 * Roundtable / event.
 *
 * The fields mirror exactly what the event page at /events/<slug> renders, so
 * filling this form in produces a complete page with nothing left blank by
 * accident. Order and grouping follow the page itself: what it is, when and
 * where, then the people, then the pictures.
 */
import { CalendarClock } from 'lucide-react'

const CITIES = ['Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Ahmedabad', 'Goa', 'Jaipur', 'Kochi', 'Chandigarh']

export default {
  name: 'roundtable',
  title: 'Roundtable / Event',
  type: 'document',
  icon: CalendarClock,
  groups: [
    { name: 'basics', title: 'The basics', default: true },
    { name: 'images', title: 'Images' },
    { name: 'when', title: 'When & where' },
    { name: 'people', title: 'Speakers & partners' },
    { name: 'extras', title: 'Extras' },
  ],

  fields: [
    /* ---------------- basics ---------------- */
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'basics',
      validation: (R) => R.required().max(120),
      description: 'Shown as the page heading. e.g. "Cyber Resilience Without Compromise"',
    },
    {
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'basics',
      options: { source: 'title', maxLength: 70 },
      validation: (R) => R.required(),
      description: 'The page lives at /events/<this>. Once people have the link, do not change it.',
    },
    {
      name: 'kind',
      title: 'Type',
      type: 'string',
      group: 'basics',
      initialValue: 'roundtable',
      options: {
        list: [
          { title: 'Closed-door roundtable (invitation only)', value: 'roundtable' },
          { title: 'Conference (open registration)', value: 'conference' },
        ],
        layout: 'radio',
      },
      validation: (R) => R.required(),
      description: 'A roundtable shows a "request an invitation" form. A conference shows "register".',
    },
    {
      name: 'summary',
      title: 'Description',
      type: 'text',
      rows: 4,
      group: 'basics',
      validation: (R) => R.max(600),
      description: 'Two or three sentences on what the session is about. Used on the page and in the Google result.',
    },
    {
      name: 'audience',
      title: 'Who it is for',
      type: 'string',
      group: 'basics',
      description: 'e.g. "CISOs, heads of AppSec and heads of DevSecOps"',
    },
    {
      name: 'topics',
      title: 'Topics',
      type: 'array',
      group: 'basics',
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
      validation: (R) => R.min(1).error('Pick at least one topic, or the event will not appear on any topic page.'),
      description: 'Decides which topic pages this appears on.',
    },

    /* ---------------- when & where ---------------- */
    {
      name: 'start',
      title: 'Date',
      type: 'date',
      group: 'when',
      options: { dateFormat: 'DD MMMM YYYY' },
      validation: (R) => R.required(),
    },
    {
      name: 'end',
      title: 'End date',
      type: 'date',
      group: 'when',
      options: { dateFormat: 'DD MMMM YYYY' },
      description: 'Only for events running more than one day. Leave empty otherwise.',
    },
    {
      name: 'city',
      title: 'City',
      type: 'string',
      group: 'when',
      options: { list: CITIES },
      validation: (R) => R.required(),
    },
    {
      name: 'venue',
      title: 'Venue',
      type: 'string',
      group: 'when',
      description: 'Leave empty and the page says "venue to be announced".',
    },
    {
      name: 'agenda',
      title: 'Agenda',
      type: 'array',
      group: 'when',
      description:
        'The running order. Leave it empty and the page shows the indicative format for this series instead, marked as indicative.',
      of: [
        {
          type: 'object',
          name: 'slot',
          fields: [
            {
              name: 'time',
              title: 'Time',
              type: 'string',
              description: 'Such as 18:30, or "Evening". Leave blank for an item with no fixed time.',
            },
            {
              name: 'item',
              title: 'What happens',
              type: 'string',
              validation: (R) => R.required(),
            },
            {
              name: 'detail',
              title: 'Detail',
              type: 'text',
              rows: 2,
              description: 'Optional: who is speaking, the panel line-up, anything worth adding.',
            },
          ],
          preview: { select: { title: 'item', subtitle: 'time' } },
        },
      ],
    },

    /* ---------------- people ---------------- */
    {
      name: 'speakers',
      title: 'Speakers',
      type: 'array',
      group: 'people',
      of: [
        {
          type: 'object',
          name: 'speaker',
          fields: [
            { name: 'name', title: 'Name', type: 'string', validation: (R) => R.required() },
            {
              name: 'role',
              title: 'Company and job title',
              type: 'string',
              description: 'e.g. "Delta Capita, Country Head - India"',
            },
            { name: 'photo', title: 'Photo', type: 'image', options: { hotspot: true } },
          ],
          preview: { select: { title: 'name', subtitle: 'role', media: 'photo' } },
        },
      ],
      description: 'Leave empty if speakers are not announced yet. The section hides itself.',
    },
    {
      name: 'partners',
      title: 'Partners',
      type: 'array',
      group: 'people',
      of: [
        {
          type: 'object',
          name: 'partner',
          fields: [
            { name: 'name', title: 'Name', type: 'string', validation: (R) => R.required() },
            { name: 'logo', title: 'Logo', type: 'image', description: 'Transparent PNG or SVG works best.' },
          ],
          preview: { select: { title: 'name', media: 'logo' } },
        },
      ],
      description: 'The brand hosting or sponsoring the roundtable, e.g. Rubrik, GitLab.',
    },

    /* ---------------- images ---------------- */
    {
      name: 'hero',
      title: 'Banner',
      type: 'image',
      group: 'images',
      options: { hotspot: true },
      description:
        'The wide image across the top of the page. Landscape, at least 1600px wide. ' +
        'Drag a file in, or click to browse.',
      fields: [{ name: 'alt', title: 'Describe this image', type: 'string' }],
      validation: (R) =>
        R.custom((v) => (v ? true : 'No banner yet. The page will use a plain header until you add one.')).warning(),
    },
    {
      name: 'image',
      title: 'Card image',
      type: 'image',
      group: 'images',
      options: { hotspot: true },
      description:
        'The picture on the card in listings, and the one shown when the page is shared on ' +
        'LinkedIn or WhatsApp. Roughly 4:3. Leave empty and the banner is used instead.',
      fields: [{ name: 'alt', title: 'Describe this image', type: 'string' }],
    },
    {
      name: 'gallery',
      title: 'Photo gallery',
      type: 'array',
      group: 'images',
      of: [{ type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', title: 'Describe this image', type: 'string' }] }],
      options: { layout: 'grid' },
      description: 'Photos from the day. Add these after the event.',
    },

    /* ---------------- extras ---------------- */
    {
      name: 'highlights',
      title: 'Highlights',
      type: 'array',
      group: 'extras',
      of: [{ type: 'string' }],
      description: 'Short bullets on what happened or what to expect. One line each.',
    },
    {
      name: 'site',
      title: 'Event website',
      type: 'url',
      group: 'extras',
      description: 'If this edition has its own domain. Leave empty otherwise.',
    },
    {
      name: 'video',
      title: 'YouTube video ID',
      type: 'string',
      group: 'extras',
      description: 'Just the ID, not the whole link. From youtube.com/watch?v=ABC123 use ABC123.',
      validation: (R) => R.regex(/^[A-Za-z0-9_-]{11}$/, { name: 'YouTube ID' }).warning('A YouTube ID is 11 characters.'),
    },
    {
      name: 'featured',
      title: 'Feature on the homepage',
      type: 'boolean',
      group: 'extras',
      initialValue: false,
      description: 'Only one event should have this on at a time.',
    },
  ],

  orderings: [
    { title: 'Date, newest first', name: 'dateDesc', by: [{ field: 'start', direction: 'desc' }] },
    { title: 'Date, oldest first', name: 'dateAsc', by: [{ field: 'start', direction: 'asc' }] },
  ],

  preview: {
    select: { title: 'title', city: 'city', start: 'start', kind: 'kind', media: 'image' },
    prepare: ({ title, city, start, kind, media }) => ({
      title,
      subtitle: [kind === 'roundtable' ? 'Roundtable' : 'Conference', city, start].filter(Boolean).join(' · '),
      media,
    }),
  },
}
