/*
 * Silicon Voices episode details.
 *
 * The episodes themselves come from the YouTube playlist automatically: upload a
 * video and it appears on /silicon-voices at the next build, with its title,
 * description and thumbnail. YouTube has no field for the guest's name, their
 * job title or the topic, so those live here.
 *
 * This document is optional. An episode with no entry still appears, using the
 * video title. Add an entry when you want the guest's name on the card.
 */
import { Mic } from 'lucide-react'

export default {
  name: 'episode',
  title: 'Episode details',
  type: 'document',
  icon: Mic,

  fields: [
    {
      name: 'videoId',
      title: 'YouTube video ID',
      type: 'string',
      validation: (R) => R.required().regex(/^[A-Za-z0-9_-]{11}$/, { name: 'YouTube ID' }),
      description:
        'The 11 characters after v= in the video link. From youtube.com/watch?v=TexJdrnlSDQ use TexJdrnlSDQ. This is what ties these details to the right video.',
    },
    {
      name: 'guest',
      title: 'Guest name',
      type: 'string',
      validation: (R) => R.required(),
    },
    {
      name: 'role',
      title: 'Company and job title',
      type: 'string',
      description: 'e.g. "Executive Director, Wells Fargo"',
    },
    {
      name: 'topic',
      title: 'Topic',
      type: 'string',
      options: {
        list: [
          { title: 'AI & Data', value: 'ai' },
          { title: 'Cybersecurity', value: 'security' },
          { title: 'DevOps & Cloud', value: 'devops' },
          { title: 'Leadership', value: 'leadership' },
        ],
        layout: 'radio',
      },
      description: 'Decides which filter the episode appears under.',
    },
    {
      name: 'titleOverride',
      title: 'Show a different title',
      type: 'string',
      description: 'Leave empty to use the YouTube title, which is usually right. Fill this in only to override it.',
    },
    {
      name: 'hidden',
      title: 'Hide this episode',
      type: 'boolean',
      initialValue: false,
      description: 'Keeps a video off the site without unlisting it on YouTube.',
    },
  ],

  preview: {
    select: { title: 'guest', role: 'role', videoId: 'videoId', hidden: 'hidden' },
    prepare: ({ title, role, videoId, hidden }) => ({
      title: [title, hidden ? '(hidden)' : null].filter(Boolean).join(' '),
      subtitle: [role, videoId].filter(Boolean).join(' · '),
    }),
  },
}
