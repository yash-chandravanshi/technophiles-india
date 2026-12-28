// Renders every route to static HTML (dist/<route>.html) so search engines and
// AI crawlers get full content, meta tags and JSON-LD without running JavaScript.
// Also writes sitemap.xml, robots.txt and llms.txt.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const server = await import(pathToFileURL(path.join(root, 'dist-server', 'entry-server.js')).href)

const SITE_URL = (process.env.VITE_SITE_URL || 'https://technophilesindia.com').replace(/\/$/, '')
const today = new Date().toISOString().slice(0, 10)
const paths = server.allPaths()

const page = (p) => {
  const { html, head } = server.render(p)
  return template.replace('<!--head-->', head).replace('<!--app-->', html)
}

for (const p of paths) {
  // Flat files (about.html, events/x.html) serve clean, slash-less URLs that match the canonical tags
  // on Vercel (cleanUrls), Cloudflare Pages, Netlify and nginx (try_files $uri $uri.html).
  const file = p === '/' ? path.join(dist, 'index.html') : path.join(dist, `${p.slice(1)}.html`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, page(p))
}
fs.writeFileSync(path.join(dist, '404.html'), page('/404'))

/*
 * Shells for pages published since this build.
 *
 * A roundtable created in /admin has no file here, so the host would answer
 * 404 before any JavaScript ran. The rewrites in vercel.json and
 * public/_redirects send those URLs here instead; the browser then reads the
 * real slug from the address bar, asks Sanity, and renders the page (or a
 * genuine 404 if there is nothing). The probe slug is one no document has, so
 * the shell renders in its loading state.
 *
 * noindex: a crawler must not file the shell itself as a page. Real
 * roundtables are prerendered above and indexable; this is scaffolding.
 */
const NOINDEX = '<meta name="robots" content="noindex">'
for (const [dir, probe] of [
  ['roundtables', '/roundtables/pending-shell'],
  ['blog', '/blog/pending-shell'],
]) {
  const file = path.join(dist, dir, '_fallback.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, page(probe).replace('</head>', `${NOINDEX}</head>`))
}

const priority = (p) => (p === '/' ? '1.0' : /^\/(events|event-calendar-2027|devops-events|cio-events|ciso-events|ai-events|gcc-events)$/.test(p) ? '0.9' : p.startsWith('/events/') ? '0.8' : '0.7')
const urls = paths
  .filter((p) => !['/privacy', '/terms'].includes(p))
  .map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod><priority>${priority(p)}</priority></url>`)
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
)

fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `# Search engines and AI assistants are welcome to read and cite this site.
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
)

fs.writeFileSync(path.join(dist, 'llms.txt'), server.llmsTxt())

// Calendar feeds people subscribe to from the Event Calendar page (served as text/calendar by .ics extension).
const feeds = server.calendarFiles()
for (const f of feeds) {
  const file = path.join(dist, f.path.slice(1))
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, f.content)
}
console.log(`Prerendered ${paths.length} pages + 404 + 2 live shells, sitemap.xml, robots.txt, llms.txt, ${feeds.length} calendar feeds`)
