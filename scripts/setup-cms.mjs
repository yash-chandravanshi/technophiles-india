#!/usr/bin/env node
/*
 * Setup for the admin panel.
 *
 *   npm run setup:cms
 *
 * Two rules this script follows:
 *
 *   1. It never dead-ends you. Every step that fails prints the equivalent
 *      clicks at sanity.io/manage, so a broken step costs a minute, not a day.
 *   2. It only uses CLI flags verified against the installed version. Sanity's
 *      CLI changes its flags between majors, and a wrong flag used to surface
 *      as a confusing error about something else entirely.
 *
 * Signing in is yours: it opens a browser, under your own account.
 * Safe to run as many times as you like.
 */
import { execFileSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, run, firstLine } from './lib/run.mjs'

const rl = createInterface({ input, output })
const b = (s) => `\u001b[1m${s}\u001b[0m`
const dim = (s) => `\u001b[2m${s}\u001b[0m`
const ok = (s) => console.log(`  \u001b[32m✓\u001b[0m ${s}`)
const warn = (s) => console.log(`  \u001b[33m!\u001b[0m ${s}`)
const step = (s) => console.log(`      ${s}`)
const sanity = (args, opts) => run('sanity', args, opts)

const MANAGE = 'https://www.sanity.io/manage'

/* ------------------------------------------------------------------ */

console.log(`\n${b('Technophiles India — admin setup')}\n`)

/* ---- 1. CLI present, and signed in? Separate problems, separate answers ---- */
const probe = sanity(['projects', 'list'])

if (probe.missing) {
  warn('The Sanity CLI is not installed.')
  step('Run: npm install')
  console.log('')
  rl.close()
  process.exit(1)
}

if (probe.notLoggedIn) {
  console.log('  Sign in to Sanity first. It opens your browser.\n')
  console.log(`      ${b('npx sanity login')}`)
  console.log(dim('      Windows PowerShell: npx.cmd sanity login\n'))
  console.log(`  Then run ${b('npm run setup:cms')} again.\n`)
  console.log(dim(`  No account yet? Sign up free at https://www.sanity.io\n`))
  rl.close()
  process.exit(1)
}

if (probe.error) {
  warn('Could not list your projects.')
  step(firstLine(probe.error))
  console.log(`\n  Nearly always this is the sign-in. Try:\n`)
  console.log(`      ${b('npx sanity login')}`)
  console.log(dim('      Windows PowerShell: npx.cmd sanity login\n'))
  console.log(`  If you are already signed in, do it in the browser instead, about five minutes:`)
  console.log(`  ${b('ADMIN-SETUP.md')} → "If you would rather do it by hand".\n`)
  rl.close()
  process.exit(1)
}

ok('Signed in to Sanity')

/* ---- 2. project. Asking beats parsing: the list output has no stable
          machine-readable form in every CLI version. ---- */
console.log('')
if (probe.out.trim()) {
  console.log(dim('  Your projects:\n'))
  console.log(
    probe.out
      .trim()
      .split('\n')
      .slice(0, 12)
      .map((l) => '    ' + l)
      .join('\n'),
  )
  console.log('')
}

let projectId = (
  await rl.question(`  Paste the Project ID to use, or press Enter to create a new project: `)
).trim()

if (!projectId) {
  console.log('\n  Creating "Technophiles India"…')
  const created = sanity([
    'projects', 'create', 'Technophiles India',
    '--dataset', 'production',
    '--dataset-visibility', 'public',
    '--yes',
    '--json',
  ])
  if (created.error) {
    warn('Could not create the project from here.')
    step(firstLine(created.error))
    console.log(`\n  Create it in the browser instead, it takes a minute:`)
    step(`1. Open ${MANAGE} → Create new project`)
    step(`2. Name it "Technophiles India", dataset "production", public`)
    step(`3. Copy the Project ID and run this again`)
    console.log('')
    rl.close()
    process.exit(1)
  }
  try {
    const body = JSON.parse(created.out)
    if (body.error) throw new Error(body.error.message || 'create failed')
    projectId = body.id || body.projectId || ''
  } catch {
    projectId = (created.out.match(/\b[a-z0-9]{8}\b/) || [])[0] || ''
  }
  if (!projectId) {
    warn('The project was created but I could not read its id from the output.')
    step(`Copy it from ${MANAGE} and run this again.`)
    console.log('')
    rl.close()
    process.exit(1)
  }
}
ok(`Project ${projectId}`)

/* ---- 3. dataset. Created with the project above; this covers the case where
          you pasted the id of a project that has none. ---- */
const dataset = 'production'
const ds = sanity(['dataset', 'list', '-p', projectId])
if (!ds.error && ds.out.split(/\s+/).includes(dataset)) {
  ok(`Dataset "${dataset}" already there`)
} else {
  const made = sanity(['dataset', 'create', dataset, '-p', projectId, '--visibility', 'public'])
  if (made.error && !/already exists/i.test(made.error)) {
    warn(`Could not create the "${dataset}" dataset.`)
    step(firstLine(made.error))
    step(`Add it at ${MANAGE} → your project → Datasets`)
  } else {
    ok(`Dataset "${dataset}"`)
  }
}

/* ---- 4. sanity.cli.js, so later CLI commands know the project ---- */
fs.writeFileSync(
  path.join(ROOT, 'sanity.cli.js'),
  `import { defineCliConfig } from 'sanity/cli'

/* Written by npm run setup:cms. Tells the Sanity CLI which project this is. */
export default defineCliConfig({
  api: { projectId: '${projectId}', dataset: '${dataset}' },
})
`,
)
ok('Wrote sanity.cli.js')

/* ---- 5. CORS. Miss this and /admin loads to a blank screen with no error. ---- */
console.log('')
const siteUrl = ((await rl.question(`  Live site address [${b('https://technophilesindia.com')}] `)).trim() ||
  'https://technophilesindia.com')
  .replace(/\/+$/, '')
  .replace(/^(?!https?:\/\/)/, 'https://')

const origins = [...new Set([
  siteUrl,
  'http://localhost:5173',
  /^https:\/\/www\./.test(siteUrl) ? siteUrl.replace('https://www.', 'https://') : siteUrl.replace('https://', 'https://www.'),
])]

const corsFailed = []
for (const origin of origins) {
  const res = sanity(['cors', 'add', origin, '--credentials', '--yes', '-p', projectId])
  if (res.error && !/already exists|duplicate|conflict/i.test(res.error)) {
    corsFailed.push(origin)
    warn(`Could not allow ${origin}`)
    step(firstLine(res.error))
  } else {
    ok(`API access allowed from ${origin}`)
  }
}
if (corsFailed.length) {
  console.log(`\n  ${b('Add these by hand or the admin panel will not connect:')}`)
  step(`${MANAGE} → your project → API → CORS origins → Add origin`)
  corsFailed.forEach((o) => step(`  ${o}   with "Allow credentials" ticked`))
}

/* ---- 6. webhook. "sanity hooks create" takes no arguments, it only prompts,
          so it cannot be driven from here. Browser steps instead. ---- */
console.log(`\n  ${b('One thing left that has to be done in the browser.')}`)
console.log('  A deploy hook makes the site rebuild when someone hits Publish.')
console.log('  Without it, publishing saves the content but the live pages do not change.\n')
step(`1. Your host → copy a deploy hook URL`)
step(`   ${dim('Vercel: Settings → Git → Deploy Hooks.  Netlify: Build & deploy → Build hooks.')}`)
step(`2. ${MANAGE} → your project → API → Webhooks → Create webhook`)
step(`3. URL: the deploy hook.  Dataset: ${dataset}.  Trigger on: create, update, delete`)
step(`4. Filter: ${dim('_type in ["roundtable", "post", "episode"]')}`)

/* ---- 7. YouTube ---- */
console.log('')
console.log('  Silicon Voices can pull straight from a YouTube playlist.')
console.log(dim('  Needs a YouTube Data API v3 key. ADMIN-SETUP.md section 2 has the steps.'))
const ytKey = (await rl.question('  YouTube API key, or press Enter to skip: ')).trim()
const ytList = ytKey ? (await rl.question('  Playlist ID (the PL... part of the link): ')).trim() : ''

/* ---- 8. .env.local ---- */
fs.writeFileSync(
  path.join(ROOT, '.env.local'),
  [
    '# Written by npm run setup:cms. Local development only.',
    '# Set the same values on your host, or the live site will not see them.',
    '',
    `VITE_SANITY_PROJECT_ID=${projectId}`,
    `VITE_SANITY_DATASET=${dataset}`,
    '',
    `YOUTUBE_API_KEY=${ytKey}`,
    `YOUTUBE_PLAYLIST_ID=${ytList}`,
    '',
    `VITE_SITE_URL=${siteUrl}`,
    '',
  ].join('\n'),
)
console.log('')
ok('Wrote .env.local')

/* ---- 9. prove it ---- */
console.log('\n  Checking…\n')
try {
  execFileSync(process.execPath, ['scripts/fetch-content.mjs'], {
    cwd: ROOT,
    stdio: 'inherit',
    env: {
      ...process.env,
      SANITY_PROJECT_ID: projectId,
      SANITY_DATASET: dataset,
      ...(ytKey ? { YOUTUBE_API_KEY: ytKey } : {}),
      ...(ytList ? { YOUTUBE_PLAYLIST_ID: ytList } : {}),
    },
  })
} catch {
  warn('The content fetch reported a problem. The detail is above.')
}

/* ---- 10. what is left ---- */
console.log(`${b('Set these on your host')}, then redeploy:\n`)
console.log(`    VITE_SANITY_PROJECT_ID = ${projectId}`)
console.log(`    VITE_SANITY_DATASET    = ${dataset}`)
if (ytKey) console.log(`    YOUTUBE_API_KEY        = ${ytKey.slice(0, 6)}…  ${dim('(in full in .env.local)')}`)
if (ytList) console.log(`    YOUTUBE_PLAYLIST_ID    = ${ytList}`)
console.log(`\n  ${b('Then:')}`)
console.log('    npm run seed:cms     put the roundtables already on the site into Sanity')
console.log('    npm run dev          open http://localhost:5173/admin and write something')
console.log(`\n  ${dim(`Invite the team at ${MANAGE} → Members.`)}\n`)

rl.close()
