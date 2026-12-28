/*
 * 2027 event calendar: iCalendar (.ics) files, Google Calendar links and helpers.
 *
 * The same builder runs at build time (scripts/prerender.mjs writes /calendar/*.ics, which people
 * subscribe to) and in the browser (the download buttons, so they also work in the preview).
 *
 * Events are all-day: timings are not announced yet. When timings are known, add `time` to the event
 * data and switch DTSTART/DTEND to local times here.
 */
import { EVENTS, SERIES, TOPICS, eventTopics } from '../data/events'
import { SITE } from '../data/site'
import { TODAY } from './format'

export const CAL_YEAR = 2027
export const CAL_PATH = '/event-calendar-2027'

/** Flagship events of the year (invitation-only roundtables are announced separately). */
export const calendarEvents = (topic) =>
  EVENTS.filter((e) => e.kind === 'conference' && e.start.startsWith(String(CAL_YEAR)) && (!topic || eventTopics(e).includes(topic))).sort(
    (a, b) => a.start.localeCompare(b.start),
  )

export const calendarName = (topic) => `Technophiles India ${CAL_YEAR}${topic ? ` — ${TOPICS[topic].label}` : ''}`
export const icsFileName = (topic) => `technophiles-india-${CAL_YEAR}${topic ? `-${topic}` : ''}.ics`
export const icsPath = (topic) => `/calendar/${icsFileName(topic)}`
export const icsUrl = (topic) => `${SITE.url}${icsPath(topic)}`
export const webcalUrl = (topic) => icsUrl(topic).replace(/^https?:/, 'webcal:')

/** Opens Google Calendar's "Add calendar" dialog for the hosted feed (needs the live https site). */
export const googleSubscribeUrl = (topic) => `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcalUrl(topic))}`

// ---------- dates ----------
const compact = (iso) => iso.replaceAll('-', '')
function nextDay(iso) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

const place = (e) => (e.venue ? `${e.venue}, ${e.city}, India` : `${e.city}, India`)
const eventUrl = (e) => `${SITE.url}/events/${e.slug}`

function details(e) {
  const s = SERIES[e.series]
  return [
    s.summary,
    e.note ? `${e.note}.` : null,
    `Who it’s for: ${e.audience || s.audience}.`,
    e.venue ? null : 'Venue and timings to be announced.',
    `Details and registration: ${eventUrl(e)}`,
  ]
    .filter(Boolean)
    .join('\n\n')
}

/** One event straight into Google Calendar (works on phones too; uses the visitor's own reminders). */
export function googleEventUrl(e) {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${e.title} — Technophiles India`,
    dates: `${compact(e.start)}/${compact(nextDay(e.end || e.start))}`,
    details: details(e),
    location: place(e),
    ctz: 'Asia/Kolkata',
  })
  return `https://calendar.google.com/calendar/render?${q}`
}

// ---------- iCalendar ----------
const text = (v) => String(v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Fold lines at 75 octets (RFC 5545 §3.1) without splitting multi-byte characters. */
function fold(line) {
  const enc = new TextEncoder()
  if (enc.encode(line).length <= 75) return line
  const out = []
  let cur = ''
  let bytes = 0
  for (const ch of line) {
    const n = enc.encode(ch).length
    const limit = out.length ? 74 : 75
    if (bytes + n > limit) {
      out.push(cur)
      cur = ''
      bytes = 0
    }
    cur += ch
    bytes += n
  }
  out.push(cur)
  return out.join('\r\n ')
}

const alarm = (trigger, when) => [
  'BEGIN:VALARM',
  'ACTION:DISPLAY',
  `TRIGGER:${trigger}`,
  `DESCRIPTION:${text(when)}`,
  'END:VALARM',
]

function vevent(e, stamp) {
  const topics = eventTopics(e).map((t) => TOPICS[t].label)
  return [
    'BEGIN:VEVENT',
    `UID:${e.slug}@technophilesindia.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(e.start)}`,
    `DTEND;VALUE=DATE:${compact(nextDay(e.end || e.start))}`,
    `SUMMARY:${text(`${e.title} — Technophiles India`)}`,
    `LOCATION:${text(place(e))}`,
    `DESCRIPTION:${text(details(e))}`,
    `URL:${eventUrl(e)}`,
    `CATEGORIES:${topics.map(text).join(',')}`,
    'STATUS:CONFIRMED',
    'TRANSP:TRANSPARENT',
    // All-day events start at 00:00, so these fire at 09:00 a week before and 09:00 the day before.
    ...alarm('-P6DT15H', `${e.title} is in one week`),
    ...alarm('-PT15H', `${e.title} is tomorrow`),
    'END:VEVENT',
  ]
}

export function buildIcs(events, { name, description } = {}) {
  const stamp = `${compact(TODAY)}T000000Z`
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Technophiles India//Event Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${text(name || calendarName())}`,
    `X-WR-CALDESC:${text(description || `Technophiles India events in ${CAL_YEAR}. ${SITE.url}${CAL_PATH}`)}`,
    'X-WR-TIMEZONE:Asia/Kolkata',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    'X-PUBLISHED-TTL:PT12H',
    ...events.flatMap((e) => vevent(e, stamp)),
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

/** All files to publish: the whole year plus one per track. */
export function calendarFiles() {
  return [null, ...Object.keys(TOPICS)]
    .map((topic) => ({ topic, events: calendarEvents(topic) }))
    .filter((c) => c.events.length)
    .map(({ topic, events }) => ({ path: icsPath(topic), content: buildIcs(events, { name: calendarName(topic) }) }))
}

/** Browser download of a calendar (used by buttons; works in the preview and offline). */
export function downloadIcs(events, fileName, name) {
  const blob = new Blob([buildIcs(events, { name })], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** FAQ for the calendar page (also published as FAQPage structured data). */
export function calendarFaqs() {
  const list = calendarEvents()
  const byTrack = Object.entries(TOPICS)
    .map(([k, t]) => [t.label, calendarEvents(k)])
    .filter(([, l]) => l.length)
  const fmt = (iso) => {
    const [y, m, d] = iso.split('-').map(Number)
    return `${d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`
  }
  const when = (e) => (e.end ? `${fmt(e.start)} to ${fmt(e.end)}` : fmt(e.start))
  return [
    [
      `When are Technophiles India’s events in ${CAL_YEAR}?`,
      `${list.length} events: ${list.map((e) => `${e.title} (${e.city}, ${when(e)})`).join('; ')}.`,
    ],
    [
      `Which ${CAL_YEAR} events are for CIOs, DevOps leaders and CISOs?`,
      byTrack.map(([label, l]) => `${label}: ${l.map((e) => e.title).join(', ')}.`).join(' '),
    ],
    [
      'How do I add the calendar to Google Calendar?',
      'On a computer, click “Add to Google Calendar” and confirm “Add”. The calendar appears under “Other calendars” and syncs to the Google Calendar app on your phone. To add a single event from your phone, use “Add to Google Calendar” on that event.',
    ],
    [
      'Will I get reminders before each event?',
      'Yes. Apple Calendar and Outlook use the reminders built into the calendar: 9 am a week before and 9 am the day before. Google Calendar sets its own reminders for added calendars, so switch them on once: Settings → the Technophiles India calendar → All-day event notifications.',
    ],
    [
      'What happens if a date or venue changes?',
      'If you added the calendar by link (Google, Apple or Outlook), it updates by itself; Google refreshes added calendars periodically, usually within a day. A downloaded .ics file is a one-time copy, so download it again after changes.',
    ],
    [
      'Can I add only one track, such as DevOps or CISO events?',
      'Yes. Choose a track at the top of the page; the Google, Apple, Outlook and download options then add only that track’s events.',
    ],
  ]
}
