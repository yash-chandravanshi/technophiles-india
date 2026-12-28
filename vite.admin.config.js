/*
 * Builds Sanity Studio on its own, into dist/admin.
 *
 * Kept apart from the website build for one reason: Studio is a large
 * application and none of it should land in the bundle a visitor downloads.
 * Only someone who opens /admin ever fetches it.
 *
 * Run by `npm run build:admin`, which `npm run build` calls when
 * VITE_SANITY_PROJECT_ID is set. With no project configured the step is
 * skipped and the site builds without an admin panel.
 */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  root: path.resolve('sanity'),
  base: '/admin/',
  /* Without this, Vite looks for .env files inside sanity/ because that is the
     root above, and never finds the project's own .env.local. */
  envDir: path.resolve('.'),
  plugins: [react()],
  server: {
    port: 3333,
    open: '/admin/',
  },
  build: {
    outDir: path.resolve('dist/admin'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 4000,
  },
})
