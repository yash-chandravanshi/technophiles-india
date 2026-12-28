/*
 * Loads .env.local and .env for scripts that run under plain Node.
 *
 * Vite reads these files itself, but only for the browser bundle. A build
 * script is just Node, and Node reads nothing, so without this the fetch step
 * reports "not configured" while .env.local sits right next to it with the
 * project id in it.
 *
 * Real environment variables always win, so a host's settings are never
 * overridden by a file someone left on their laptop.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))))

/** Files are read in order; the first to define a key wins. */
const FILES = ['.env.local', '.env']

export function loadEnv() {
  const found = []
  for (const name of FILES) {
    const file = path.join(ROOT, name)
    if (!fs.existsSync(file)) continue
    found.push(name)
    for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
      const line = raw.trim()
      if (!line || line.startsWith('#')) continue
      const eq = line.indexOf('=')
      if (eq < 1) continue
      const key = line.slice(0, eq).trim()
      let value = line.slice(eq + 1).trim()
      // strip matching quotes, which people paste in without meaning to
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1)
      }
      if (value !== '' && process.env[key] === undefined) process.env[key] = value
    }
  }
  return found
}

export { ROOT }
