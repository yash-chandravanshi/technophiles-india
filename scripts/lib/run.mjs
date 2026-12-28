/*
 * Running a local CLI from a script, on every platform.
 *
 * Not `npx`: on Windows that resolves to npx.cmd or npx.ps1, which
 * execFileSync cannot launch without a shell, and npx.ps1 is blocked outright
 * by the default PowerShell execution policy. Both failures look like the tool
 * is missing when it is sitting in node_modules.
 *
 * Instead the package's own entry file is handed to the node binary already
 * running this script. No shell, no PATH, no .cmd, and the version used is the
 * one in package.json rather than whatever npx decides to fetch.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))))

const ENTRIES = {
  sanity: ['node_modules/sanity/bin/sanity', 'node_modules/@sanity/cli/bin/sanity'],
  vite: ['node_modules/vite/bin/vite.js'],
}

/** Absolute path to a local CLI's entry file, or null if it is not installed. */
export function entry(tool) {
  for (const rel of ENTRIES[tool] || []) {
    const p = path.join(ROOT, ...rel.split('/'))
    if (fs.existsSync(p)) return p
  }
  return null
}

/**
 * Run a local CLI.
 * Returns { out } on success, or { error, missing, notLoggedIn } on failure —
 * never throws, and never reports one kind of failure as another.
 */
export function run(tool, args, { inherit = false, env = {} } = {}) {
  const bin = entry(tool)
  if (!bin) {
    return {
      error: `${tool} is not installed. Run: npm install`,
      missing: true,
    }
  }
  try {
    const out = execFileSync(process.execPath, [bin, ...args], {
      cwd: ROOT,
      encoding: 'utf8',
      env: { ...process.env, ...env },
      stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
      maxBuffer: 32 * 1024 * 1024,
    })
    return { out: out || '' }
  } catch (err) {
    const text = String(err.stderr || '') + String(err.stdout || '') + String(err.message || '')
    return {
      error: text.trim(),
      notLoggedIn:
        /must login|not logged in|sanity login|unauthorized|401|no api token|failed to list projects/i.test(
          text,
        ),
    }
  }
}

/** First line of an error, for a one-line report. */
export const firstLine = (s) =>
  String(s || '')
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith('at '))
    || String(s || '').trim().slice(0, 160)
