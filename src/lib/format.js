/* global __BUILD_DATE__ */
export const TODAY = typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : new Date().toISOString().slice(0, 10)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/* Tolerates both "2027-03-26" and a full timestamp like
   "2026-12-18T09:00:00.000Z", which is what Sanity sends for a datetime. */
const parts = (iso) => {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number)
  return { y, m, d }
}

/** "12 Feb 2027" or "19–21 Mar 2027" or "25 Sep – 2 Oct 2026" */
export function formatDate(start, end, { long = false } = {}) {
  const M = long ? MONTHS_LONG : MONTHS
  const a = parts(start)
  if (!end || end === start) return `${a.d} ${M[a.m - 1]} ${a.y}`
  const b = parts(end)
  if (a.y === b.y && a.m === b.m) return `${a.d}–${b.d} ${M[a.m - 1]} ${a.y}`
  if (a.y === b.y) return `${a.d} ${M[a.m - 1]} – ${b.d} ${M[b.m - 1]} ${a.y}`
  return `${a.d} ${M[a.m - 1]} ${a.y} – ${b.d} ${M[b.m - 1]} ${b.y}`
}

/** Pieces for the signature date block on event cards. */
export function dateBlock(start, end) {
  const a = parts(start)
  const b = end ? parts(end) : null
  const day = String(a.d).padStart(2, '0') + (b && b.m === a.m && b.d !== a.d ? `–${String(b.d).padStart(2, '0')}` : '')
  return { day, monthYear: `${MONTHS[a.m - 1]} ${a.y}` }
}

export const isUpcoming = (e) => (e.end || e.start) >= TODAY

export function daysUntil(iso, from = new Date()) {
  const target = new Date(`${iso}T09:00:00+05:30`)
  return Math.max(0, Math.ceil((target - from) / 86400000))
}

export const year = (iso) => Number(iso.slice(0, 4))

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
/** "Fri" — computed in UTC so prerendered and hydrated output always match. */
export const weekday = (iso) => DAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()]

/** "Priya Raghavan" -> "PR". Used where a person has no photo. */
export const initials = (name) =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase()
