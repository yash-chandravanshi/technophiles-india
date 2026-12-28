/*
 * One command to make /admin work on a deployed domain.
 *
 * The Studio is static files, so deploying it is nothing special. The one
 * thing that has to happen outside the build is telling Sanity to accept
 * browser requests from the live domain — without it /admin loads and then
 * shows "Connect this Studio to your project" instead of a login.
 *
 *   npm run go-live                          # uses VITE_SITE_URL
 *   npm run go-live -- https://foo.com       # or pass domains explicitly
 *
 * Safe to run twice: an origin that is already allowed is reported and
 * skipped, not duplicated.
 */
import { run, firstLine } from './lib/run.mjs'
import { loadEnv } from './lib/env.mjs'

loadEnv()

const projectId = process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID
if (!projectId) {
  console.error('No VITE_SANITY_PROJECT_ID. Add it to .env.local first.')
  process.exit(1)
}

/* Normalise to scheme + host, which is the only shape Sanity accepts. */
function originOf(value) {
  const raw = String(value || '').trim()
  if (!raw) return null
  try {
    return new URL(raw.includes('://') ? raw : `https://${raw}`).origin
  } catch {
    return null
  }
}

const asked = process.argv.slice(2).filter((a) => !a.startsWith('-'))
const origins = [...new Set([...asked, process.env.VITE_SITE_URL].map(originOf).filter(Boolean))]

if (!origins.length) {
  console.error('No domain given and no VITE_SITE_URL set.')
  console.error('Try: npm run go-live -- https://technophilesindia.com')
  process.exit(1)
}

const existing = run('sanity', ['cors', 'list', '--project', projectId])
if (existing.notLoggedIn) {
  console.error('Not signed in to Sanity. Run this first, then try again:\n')
  console.error('  npm run cms -- login\n')
  process.exit(1)
}
if (existing.missing) {
  console.error(existing.error)
  process.exit(1)
}

console.log(`Project ${projectId}\n`)
let failed = 0

for (const origin of origins) {
  if (existing.out && existing.out.includes(origin)) {
    console.log(`  already allowed  ${origin}`)
    continue
  }
  /* --credentials is required: the Studio sends a session cookie. */
  const res = run('sanity', ['cors', 'add', origin, '--credentials', '--yes', '--project', projectId])
  if (res.error) {
    // Adding the same origin twice is not a real failure.
    if (/already exists|duplicate/i.test(res.error)) {
      console.log(`  already allowed  ${origin}`)
      continue
    }
    failed++
    console.error(`  FAILED           ${origin}\n                   ${firstLine(res.error)}`)
    continue
  }
  console.log(`  allowed          ${origin}`)
}

console.log(
  failed
    ? '\nSome origins could not be added. /admin will not sign in from those domains.'
    : '\nDone. /admin can sign in from these domains.\n' +
      'Anyone else still sees a login they cannot pass — invite the client at\n' +
      `https://www.sanity.io/manage/project/${projectId}/members`,
)
process.exit(failed ? 1 : 0)
