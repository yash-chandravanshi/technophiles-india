/*
 * The Sanity CLI, run through node rather than npx.
 *
 *   npm run cms -- login
 *   npm run cms -- cors list
 *   npm run cms -- users invite
 *
 * On Windows `npx sanity` resolves to npx.cmd or npx.ps1; the first cannot be
 * launched without a shell and the second is blocked by the default PowerShell
 * execution policy. Both look like "sanity is not installed" when it is right
 * there in node_modules. This hands the CLI's own entry file to the node
 * binary already running, so it behaves the same everywhere.
 */
import { spawn } from 'node:child_process'
import { entry, ROOT } from './lib/run.mjs'
import { loadEnv } from './lib/env.mjs'

loadEnv()

const bin = entry('sanity')
if (!bin) {
  console.error('Sanity is not installed. Run: npm install')
  process.exit(1)
}

const args = process.argv.slice(2)
if (!args.length) {
  console.log('Usage: npm run cms -- <command>\n')
  console.log('  npm run cms -- login          sign in')
  console.log('  npm run cms -- cors list      show which domains /admin may sign in from')
  console.log('  npm run cms -- users invite   invite the client to the Studio\n')
  process.exit(0)
}

/* Inherited stdio keeps the CLI's own prompts working — several of its
   commands are interactive and cannot be driven any other way. */
const child = spawn(process.execPath, [bin, ...args], { cwd: ROOT, stdio: 'inherit' })
child.on('exit', (code) => process.exit(code ?? 0))
child.on('error', (err) => {
  console.error(err.message)
  process.exit(1)
})
