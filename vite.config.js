import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Build date drives "upcoming" vs "past" events so prerendered HTML and the
// hydrated app always agree. Rebuild on every content change (or nightly).
const BUILD_DATE = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10)

/** Injects Google Tag Manager when VITE_GTM_ID is set, and preview-only tags. */
function htmlTags(env, mode) {
  return {
    name: 'technophiles-html-tags',
    transformIndexHtml(html) {
      let out = html
      if (env.VITE_GTM_ID) {
        const id = env.VITE_GTM_ID
        out = out.replace(
          '<!--gtm-head-->',
          `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');</script>`,
        )
        out = out.replace(
          '<!--gtm-body-->',
          `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`,
        )
      }
      if (mode === 'artifact') {
        out = out.replace(
          '<!--head-->',
          `<title>Technophiles India — Website Redesign Preview</title>
    <meta name="claude:search" content="A multi-page website preview for a technology events company: home, about, services, events with detail pages, a video podcast, partners, media and contact pages. Bold cobalt blue and acid lime on warm paper, condensed poster headlines, event tickets and a delegate-pass registration card, labelled photo placeholders, working navigation, filters and forms. Also known as a conference website, event company homepage or corporate site redesign." />`,
        )
      }
      return out
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const artifact = mode === 'artifact'
  return {
    base: artifact ? './' : '/',
    plugins: [react(), tailwindcss(), htmlTags(env, mode)],
    define: { __BUILD_DATE__: JSON.stringify(BUILD_DATE) },
    build: {
      outDir: artifact ? 'dist-preview' : 'dist',
      emptyOutDir: true,
      assetsInlineLimit: 0,
    },
  }
})
