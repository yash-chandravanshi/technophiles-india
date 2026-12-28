/*
 * Sanity Studio — the admin panel, served at /admin.
 *
 * It is built separately from the website (see vite.admin.config.js) so none of
 * its weight lands in the pages visitors load. Sign-in, user accounts and
 * permissions are handled by Sanity: no password is stored in this repository.
 */
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemas'

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID
const dataset = import.meta.env.VITE_SANITY_DATASET || 'production'

export default defineConfig({
  name: 'technophiles-india',
  title: 'Technophiles India',
  basePath: '/admin',
  projectId,
  dataset,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Roundtables & events')
              .schemaType('roundtable')
              .child(S.documentTypeList('roundtable').title('Roundtables & events').defaultOrdering([{ field: 'start', direction: 'desc' }])),
            S.listItem()
              .title('Blog posts')
              .schemaType('post')
              .child(S.documentTypeList('post').title('Blog posts').defaultOrdering([{ field: 'publishedAt', direction: 'desc' }])),
            S.divider(),
            S.listItem()
              .title('Silicon Voices details')
              .schemaType('episode')
              .child(S.documentTypeList('episode').title('Episode details')),
          ]),
    }),
  ],

  schema: { types: schemaTypes },

  document: {
    // Publishing is what puts something on the website, so say so on the button.
    actions: (prev) => prev,
  },
})
