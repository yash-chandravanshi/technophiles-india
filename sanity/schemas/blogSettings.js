/*
 * Blog settings — one document, not a list.
 *
 * It exists for the promotional banner that sits at the foot of every post.
 * Writing it here once means a new event can be promoted across the whole
 * archive by editing a single document, rather than reopening every post.
 * Any individual post can still override it or turn it off.
 */
import { Megaphone } from 'lucide-react'

/**
 * The banner's fields, shared by this document and the per-post override so
 * the two are filled in the same way.
 *
 * `required` is off on the override copy: a post set to "custom" is validated
 * by the post schema instead, which can say something more useful than
 * "required" about a half-filled override.
 */
export const ctaFields = ({ required = false } = {}) => [
  {
    name: 'eyebrow',
    title: 'Small label',
    type: 'string',
    description: 'The line above the heading, in capitals. Something like "Next roundtable" or "Registration open".',
  },
  {
    name: 'heading',
    title: 'Heading',
    type: 'string',
    validation: required ? (R) => R.required() : undefined,
  },
  {
    name: 'text',
    title: 'Supporting line',
    type: 'text',
    rows: 2,
    description: 'Optional. One sentence on what the reader gets.',
  },
  {
    name: 'label',
    title: 'Button text',
    type: 'string',
    validation: required
      ? (R) => R.required().max(30)
      : (R) => R.max(30).warning('A button reads best under about 30 characters.'),
    description: 'What the button says — "Register", "Request an invitation", "See the programme".',
  },
  {
    name: 'url',
    title: 'Button address',
    type: 'string',
    validation: (R) => {
      const shape = (rule) =>
        rule.custom((v) =>
          !v || /^(https?:\/\/|mailto:|tel:|\/)/.test(v)
            ? true
            : 'Start with https://, mailto:, tel:, or / for a page on this site.',
        )
      return required ? shape(R.required()) : shape(R)
    },
    description: 'A full address, or start with / for a page on this site, such as /contact.',
  },
]

export default {
  name: 'blogSettings',
  title: 'Blog settings',
  type: 'document',
  icon: Megaphone,

  fields: [
    {
      name: 'ctaEnabled',
      title: 'Show the banner on posts',
      type: 'boolean',
      initialValue: true,
      description: 'Turn this off to remove the banner from every post at once.',
    },
    {
      name: 'cta',
      title: 'Default banner',
      type: 'object',
      fields: ctaFields(),
      description: 'Appears at the foot of every post, unless that post sets its own or turns it off.',
    },
  ],

  preview: {
    select: { heading: 'cta.heading', on: 'ctaEnabled' },
    prepare: ({ heading, on }) => ({
      title: 'Blog settings',
      subtitle: on === false ? 'Banner hidden on all posts' : heading ? `Banner: ${heading}` : 'Banner not written yet',
    }),
  },
}
