/*
 * Builds Sanity Studio into dist/admin, but only when there is a project to
 * connect it to. With no VITE_SANITY_PROJECT_ID the step is skipped and the
 * site deploys exactly as it did before, so adding the CMS later needs no
 * change to the build.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { entry, ROOT as root } from './lib/run.mjs'
import { loadEnv } from './lib/env.mjs'

loadEnv()
const projectId = process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID

if (!projectId) {
  console.log('Admin     skipped (no VITE_SANITY_PROJECT_ID). The site is built without /admin.\n')
  process.exit(0)
}

// The Studio reads this at build time; accept either spelling of the variable.
process.env.VITE_SANITY_PROJECT_ID = projectId
process.env.VITE_SANITY_DATASET = process.env.VITE_SANITY_DATASET || process.env.SANITY_DATASET || 'production'

console.log('Admin     building Sanity Studio into dist/admin')
/* node's own binary, not npx: npx.cmd cannot be spawned directly on Windows. */
const vite = entry('vite')
if (!vite) {
  console.log('Admin     vite is not installed. Run: npm install\n')
  process.exit(0)
}
execFileSync(process.execPath, [vite, 'build', '--config', 'vite.admin.config.js'], { cwd: root, stdio: 'inherit' })

/*
 * Keep /admin out of search results three ways: a robots rule, a noindex tag in
 * the page itself, and no link to it from anywhere on the site. The login is
 * what actually protects it; these only stop it being listed.
 */
const robots = path.join(root, 'dist', 'robots.txt')
if (fs.existsSync(robots)) {
  const txt = fs.readFileSync(robots, 'utf8')
  if (!txt.includes('Disallow: /admin')) {
    fs.writeFileSync(robots, txt.replace(/^(User-agent:\s*\*\s*\n)/m, '$1Disallow: /admin\n'))
    console.log('Admin     added "Disallow: /admin" to robots.txt')
  }
}
console.log('')
