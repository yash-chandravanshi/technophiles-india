#!/usr/bin/env node
/*
 * Puts the roundtables already on the site into Sanity, so the Studio has real
 * content the first time someone opens it instead of an empty list.
 *
 *   npm run seed:cms
 *
 * Eighteen documents: the two upcoming roundtables and the sixteen past ones
 * from the record list on the CXO Roundtables page. Titles, dates, cities,
 * venues and partners. No images: those were never in the site's files, so
 * there is nothing to carry across.
 *
 * Safe to run twice. Each document has a fixed id, so a second run updates the
 * same records rather than creating duplicates. It will NOT overwrite edits
 * made in the Studio unless you pass --replace.
 */
import fs from 'node:fs'
import path from 'node:path'
import { ROOT as root, run, firstLine } from './lib/run.mjs'
import { loadEnv } from './lib/env.mjs'

const file = path.join(root, 'scripts', 'seed-data.ndjson')

const b = (s) => `\u001b[1m${s}\u001b[0m`
const dim = (s) => `\u001b[2m${s}\u001b[0m`

loadEnv()

const projectId = process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID
const dataset = process.env.VITE_SANITY_DATASET || process.env.SANITY_DATASET || 'production'

if (!projectId) {
  console.log(`\n  No Sanity project configured. Run ${b('npm run setup:cms')} first.\n`)
  process.exit(1)
}
if (!fs.existsSync(file)) {
  console.log(`\n  ${file} is missing.\n`)
  process.exit(1)
}

const docs = fs.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean)
const replace = process.argv.includes('--replace')

console.log(`\n  Importing ${b(String(docs.length))} roundtables into ${b(projectId)} / ${dataset}`)
console.log(
  dim(
    replace
      ? '  --replace: anything already there with these ids is overwritten.'
      : '  Existing documents are left alone. Pass --replace to overwrite them.',
  ) + '\n',
)

/* captured, not inherited: with inherited output the error text goes straight
   to the terminal and this script is left with only "Command failed", which
   cannot be told apart from a login problem or a permissions problem. */
const res = run('sanity', [
  'documents', 'create', file,
  '--project', projectId,
  '--dataset', dataset,
  replace ? '--replace' : '--missing',
])
if (res.out) console.log(res.out.trim())

if (res.missing) {
  console.log(`\n  The Sanity CLI is not installed. Run ${b('npm install')}.\n`)
  process.exit(1)
}
if (res.notLoggedIn) {
  console.log(`\n  Not signed in. Run ${b('npx sanity login')} and try again.`)
  console.log(dim('  On Windows PowerShell, use npx.cmd sanity login\n'))
  process.exit(1)
}
if (res.error) {
  console.log(`\n  Import failed.`)
  console.log(`    ${firstLine(res.error)}`)
  console.log(dim(`    If that mentions permissions, check Manage → Members for ${projectId}.\n`))
  process.exit(1)
}
console.log(`\n  Done. Open ${b('/admin')} and they are under "Roundtables & events".`)
console.log(dim('  They have no images yet: add a banner to each from the Images tab.\n'))
