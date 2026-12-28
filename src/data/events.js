import { isUpcoming } from '../lib/format'
import { EVENT_MEDIA, asset } from './media'
import { REMOTE_EVENTS } from './remote'

/*
 * CMS-ready content: each array maps 1:1 to a collection in a headless CMS
 * (Sanity / Strapi / Contentful). Replace the exports with build-time fetches.
 *
 * Sources: technophilesindia.com/conferences.php and /roundtable.php (Dec 2026),
 * the 2027 calendar shared by the Technophiles team (Calendar_2027 PDF: dates, cities and audiences;
 * The CIO Collective III moved from 26 to 12 February), and published press coverage.
 * Venues marked null are not yet announced. Series summaries are draft copy — review before launch.
 */

export const TOPICS = {
  devops: { label: 'DevOps & Platform', path: '/devops-events' },
  cio: { label: 'CIO & IT Leadership', path: '/cio-events' },
  ciso: { label: 'CISO & Security', path: '/ciso-events' },
  ai: { label: 'AI & Data', path: '/ai-events' },
  gcc: { label: 'GCC Leadership', path: '/gcc-events' },
}

export const SERIES = {
  'cio-collective': {
    name: 'The CIO Collective',
    topics: ['cio'],
    site: 'https://theciocollective.in/',
    summary:
      'A flagship gathering of CIOs and senior IT leaders on the decisions shaping enterprise technology: AI, cybersecurity, cloud and data.',
    audience: 'CIOs, CTOs, CDOs and senior IT leaders',
    format: ['Keynotes from enterprise technology leaders', 'Panel discussions', 'Peer networking', 'Recognition of technology leadership'],
  },
  'dine-with-devops': {
    name: 'Dine with DevOps',
    topics: ['devops'],
    site: 'https://dinewithdevops.com/',
    summary:
      'An evening format for DevOps, platform engineering and SRE leaders: keynotes, candid panels and industry recognition, followed by dinner and conversation.',
    audience: 'Heads of DevOps, platform engineering, SRE and engineering leaders',
    format: ['Keynotes', 'Panel discussions', 'Awards for engineering teams', 'Dinner and networking'],
  },
  'sundowner-devops': {
    name: 'Sundowner with DevOps',
    topics: ['devops'],
    site: 'https://sundownerwithdevops.com/',
    summary:
      'The open-air sundown edition of the DevOps series: a silent-conference format with keynotes, panels on cloud-native and intelligent operations, and leadership awards as the sun sets over Mumbai.',
    audience: 'DevOps, DevSecOps, cloud and platform leaders',
    format: ['Silent-conference keynotes', 'Panel discussions', 'Leadership awards', 'Sundowner networking'],
  },
  alphasec: {
    name: 'Dine with AlphaSec',
    topics: ['ciso'],
    site: 'https://dinewithalphasec.com/',
    summary:
      'An evening for CISOs and security leaders: conversations on threats, resilience and the business of security, over dinner.',
    audience: 'CISOs, CSOs and security leaders',
    format: ['Keynotes', 'Panel discussions', 'Recognition', 'Dinner and networking'],
  },
  'appsec-live': {
    name: 'AppSec Live',
    topics: ['ciso', 'devops'],
    site: 'https://appseclive.in/',
    summary: 'Application security leaders and practitioners on securing software from code to cloud.',
    audience: 'Application security, DevSecOps and engineering leaders',
    format: ['Keynotes', 'Panel discussions', 'Partner showcases', 'Networking'],
  },
  'india-ai-day': {
    name: 'India AI Day',
    topics: ['ai', 'cio'],
    site: 'https://indiaaiday.com/',
    summary:
      'A day on putting data and AI to work in Indian enterprises: strategy, platforms, governance and measurable results.',
    audience: 'CIOs, CDOs, heads of data and AI leaders',
    format: ['Keynotes', 'Panel discussions', 'Use-case sessions', 'Networking'],
  },
  'gcc-connect': {
    name: 'India GCC Connect',
    topics: ['gcc', 'cio'],
    site: 'https://indiagccconnect.com/',
    summary:
      "Leaders of Global Capability Centres on talent, technology and the next phase of India's GCC growth.",
    audience: 'GCC heads, site leaders and technology leaders in Global Capability Centres',
    format: ['Keynotes', 'Leadership panels', 'Peer networking', 'Recognition'],
  },
  'testing-days': {
    name: 'Testing Days',
    topics: ['devops'],
    site: null,
    summary: 'Quality engineering and software testing leaders on automation, AI in testing and shipping with confidence.',
    audience: 'Heads of QA, quality engineering and test automation leaders',
    format: ['Keynotes', 'Panel discussions', 'Practitioner sessions', 'Networking'],
  },
  'devops-club': {
    name: 'The DevOps Club',
    topics: ['devops'],
    site: 'https://devopsclub.in/',
    summary:
      'Three days in Goa for DevOps and platform leaders: sessions, peer conversations and time to connect away from the office.',
    audience: 'DevOps, platform and SRE leaders',
    format: ['Leadership sessions', 'Peer roundtables', 'Evening networking', 'Experiences in Goa'],
  },
  roundtable: {
    name: 'CXO Roundtable',
    topics: [],
    site: null,
    summary:
      'A closed-door, invitation-only conversation for a small group of senior technology leaders, hosted with a technology partner.',
    audience: 'Invited CIOs, CTOs, CISOs and technology heads',
    format: ['Welcome and context from the host', 'Moderated discussion', 'Dinner and networking'],
  },
}

const E = (o) => ({ kind: 'conference', venue: null, partners: [], highlights: [], coverage: [], ...o })

const RAW_EVENTS = [
  // ---------- Upcoming ----------
  E({ slug: 'code-defines-the-cloud-pune-2026', title: 'Code Defines the Cloud', series: 'roundtable', kind: 'roundtable', start: '2026-12-17', city: 'Pune', venue: 'JW Marriott Pune', topics: ['devops', 'cio'] }),
  E({ slug: 'scaling-agentic-engineering-bengaluru-2027', title: 'Scaling Agentic Engineering for Digital-First Enterprises', series: 'roundtable', kind: 'roundtable', start: '2027-01-22', city: 'Bengaluru', partners: ['GitLab'], topics: ['devops', 'ai'] }),
  E({ slug: 'the-cio-collective-iii-2027', title: 'The CIO Collective III', series: 'cio-collective', start: '2027-02-12', city: 'Mumbai', featured: true, topics: ['cio', 'ciso'], audience: 'CIOs, CTOs, CISOs, Chief Data Officers, Chief Digital Officers and IT heads' }),
  E({ slug: 'testing-days-2027', title: 'Testing Days 2027', series: 'testing-days', start: '2027-03-05', city: 'Mumbai', topics: ['devops'], audience: 'Chief Technology Officers and heads of quality engineering, software testing, DevOps and applications' }),
  E({ slug: 'the-devops-club-goa-2027', title: 'The DevOps Club', series: 'devops-club', start: '2027-03-19', end: '2027-03-21', city: 'Goa', topics: ['devops'], audience: 'CTOs and heads / SVPs of DevOps, DevSecOps, engineering, AppSec and SRE' }),
  E({ slug: 'appsec-live-mumbai-2027', title: 'AppSec Live — Mumbai', series: 'appsec-live', start: '2027-04-23', city: 'Mumbai', topics: ['ciso', 'devops'], audience: 'CISOs, heads of AppSec, CTOs, heads of DevSecOps and heads of engineering' }),
  E({ slug: 'dine-with-devops-ix-bengaluru-2027', title: 'Dine with DevOps IX', series: 'dine-with-devops', start: '2027-05-21', city: 'Bengaluru', topics: ['devops', 'cio'], audience: 'Heads / directors / VPs of DevOps, DevSecOps, engineering, AppSec and SRE, CIOs, CTOs and chief / principal architects' }),
  E({ slug: 'india-ai-day-data-ai-2027', title: 'India AI Day: Data & AI', series: 'india-ai-day', start: '2027-08-13', city: 'Mumbai', topics: ['ai', 'cio'], audience: 'Chief AI Officers, Chief Digital Officers, CTOs, heads of data & AI, AI & automation and data science leaders' }),
  E({ slug: 'dine-with-devops-x-delhi-2027', title: 'Dine with DevOps X', series: 'dine-with-devops', start: '2027-08-20', city: 'Delhi', topics: ['devops', 'cio'], audience: 'Heads / directors / VPs of DevOps, DevSecOps, engineering, AppSec and SRE, CIOs, CTOs and chief / principal architects' }),
  E({ slug: 'appsec-live-bengaluru-2027', title: 'AppSec Live — Bengaluru', series: 'appsec-live', start: '2027-09-17', city: 'Bengaluru', topics: ['ciso', 'devops'], audience: 'CISOs, heads of AppSec, CTOs, heads of DevSecOps and heads of engineering' }),
  E({ slug: 'sundowner-with-cisos-2027', title: 'Sundowner with CISOs — Dine with AlphaSec IV', series: 'alphasec', start: '2027-10-29', city: 'Mumbai', topics: ['ciso', 'devops'], audience: 'CISOs, heads of AppSec, CTOs, heads of DevSecOps and heads of engineering' }),
  E({ slug: 'sundowner-with-devops-iii-2027', title: 'Sundowner with DevOps III', series: 'sundowner-devops', start: '2027-11-19', city: 'Mumbai', topics: ['devops', 'cio'], note: 'The 11th edition of Dine with DevOps', audience: 'CTOs, heads / directors / VPs of DevOps, DevSecOps, engineering, AppSec and SRE, CIOs and chief / principal architects' }),
  E({ slug: 'india-gcc-connect-iii-2027', title: 'India GCC Connect III', series: 'gcc-connect', start: '2027-12-03', city: 'Hyderabad', topics: ['gcc', 'cio'], audience: 'Heads of GCC, IT, technology, digital, engineering and DevSecOps, CTOs, CIOs and CDOs' }),
  E({ slug: 'india-ai-day-2027', title: 'India AI Day', series: 'india-ai-day', start: '2027-12-10', city: 'Mumbai', topics: ['ai', 'cio', 'ciso'], audience: 'CIOs, CDOs, CISOs, heads of security and IAM leaders' }),

  // ---------- Past ----------
  E({ slug: 'india-gcc-connect-ii-2026', title: 'India GCC Connect II', series: 'gcc-connect', start: '2026-12-04', city: 'Bengaluru', venue: 'Aloft by Marriott, Outer Ring Road' }),
  E({
    slug: 'sundowner-with-devops-ii-2026',
    title: 'Sundowner with DevOps II',
    series: 'sundowner-devops',
    start: '2026-11-20',
    city: 'Mumbai',
    venue: 'Razzberry Rhinoceros, Juhu',
    partners: ['HCLTech', 'The Economic Times', 'YugabyteDB', 'Upwind', 'Orca Security', 'Checkmarx'],
    highlights: [
      'Keynotes from experts at Upwind, Orca Security and Checkmarx',
      'Panels on cloud-native security and intelligent operations',
      'Leadership Awards presented by YugabyteDB',
      'Supported by HCLTech and The Economic Times',
    ],
    coverage: ['et-sundowner-2026'],
  }),
  E({ slug: 'appsec-live-bengaluru-2026', title: 'AppSec Live 2026 — Bengaluru', series: 'appsec-live', start: '2026-09-03', city: 'Bengaluru', venue: 'JW Marriott Bengaluru' }),
  E({ slug: 'dine-with-devops-vii-delhi-2026', title: 'Dine with DevOps VII', series: 'dine-with-devops', start: '2026-08-21', city: 'Delhi', venue: 'The Leela Ambience Convention Hotel' }),
  E({ slug: 'india-ai-day-2026', title: 'India AI Day 2026', series: 'india-ai-day', start: '2026-08-06', city: 'Mumbai', venue: 'Courtyard by Marriott' }),
  E({ slug: 'dine-with-devops-vi-bengaluru-2026', title: 'Dine with DevOps VI', series: 'dine-with-devops', start: '2026-05-15', city: 'Bengaluru', venue: 'The Ritz-Carlton' }),
  E({ slug: 'dine-with-alphasec-iii-2026', title: 'Dine with AlphaSec III', series: 'alphasec', start: '2026-04-17', city: 'Mumbai', venue: 'Holiday Inn Mumbai International Airport' }),
  E({ slug: 'the-cio-collective-ii-2026', title: 'The CIO Collective II', series: 'cio-collective', start: '2026-02-27', city: 'Mumbai', venue: 'Courtyard by Marriott' }),
  E({ slug: 'dine-with-devops-v-sundowner-2025', title: 'Dine with DevOps V — Sundowner Edition', series: 'sundowner-devops', start: '2025-11-28', city: 'Mumbai', venue: 'Razzberry Rhinoceros, Juhu', partners: ['Last9'], highlights: ['The first sundown edition of the DevOps series', 'Last9 among the exhibit partners'] }),
  E({ slug: 'dine-with-alphasec-ii-2025', title: 'Dine with AlphaSec II', series: 'alphasec', start: '2025-09-10', city: 'Mumbai', venue: 'Courtyard by Marriott Mumbai International Airport', coverage: ['et-alphasec-2025'], highlights: ['Covered by The Economic Times as a landmark gathering for cybersecurity leaders'] }),
  E({ slug: 'dine-with-devops-iv-delhi-2025', title: 'Dine with DevOps IV', series: 'dine-with-devops', start: '2025-08-22', city: 'Delhi', venue: 'The Grand, New Delhi' }),
  E({ slug: 'india-gcc-connect-2025', title: 'India GCC Connect', series: 'gcc-connect', start: '2025-06-19', city: 'Bengaluru', venue: 'Four Seasons Hotel at Embassy ONE' }),
  E({ slug: 'dine-with-devops-iii-bengaluru-2025', title: 'Dine with DevOps III', series: 'dine-with-devops', start: '2025-05-16', city: 'Bengaluru', venue: 'Shangri-La Bengaluru', highlights: ['Engineering Excellence awards, including the Financial Services category won by Jodo'] }),
  E({ slug: 'the-cio-collective-2025', title: 'The CIO Collective', series: 'cio-collective', start: '2025-02-21', city: 'Delhi', venue: 'Radisson Blu' }),
  E({ slug: 'dine-with-devops-ii-mumbai-2024', title: 'Dine with DevOps II', series: 'dine-with-devops', start: '2024-11-22', city: 'Mumbai', venue: 'Courtyard by Marriott', partners: ['Canarys Automations'], highlights: ['Co-hosted with Canarys Automations', 'Reported by ANI, PTI, Business Standard and The Print'], coverage: ['ani-dwd2-2024', 'infotech-dwd2-2024'] }),
  E({ slug: 'dine-with-alphasec-i-2024', title: 'Dine with AlphaSec I', series: 'alphasec', start: '2024-10-25', city: 'Mumbai', venue: 'Courtyard by Marriott' }),
  E({ slug: 'dine-with-devops-i-bengaluru-2024', title: 'Dine with DevOps I', series: 'dine-with-devops', start: '2024-08-30', city: 'Bengaluru', venue: 'Sheraton Grand Whitefield', coverage: ['republic-dwd-2024'], highlights: ['Called a benchmark for immersive tech events in Bengaluru by Republic World'] }),
]

/** Each event with its real media (banner, photos, speakers, own website, highlights video). */
const BUILT_IN_EVENTS = RAW_EVENTS.map((e) => {
  const m = EVENT_MEDIA[e.slug] || {}
  return {
    ...e,
    site: m.site || SERIES[e.series]?.site || null,
    image: asset(m.image) || null,
    hero: asset(m.hero || m.image) || null,
    seriesArt: Boolean(m.seriesArt),
    gallery: (m.gallery || []).map(asset),
    speakers: (m.speakers || []).map((sp) => ({ ...sp, photo: asset(sp.photo) })),
    video: m.video || null,
  }
})

/*
 * Events published from /admin are merged in here. A slug that exists in both
 * places is taken from the CMS, so an event first written in this file can be
 * moved into the Studio later without creating a duplicate page.
 */
const cmsSlugs = new Set(REMOTE_EVENTS.map((e) => e.slug))
const ALL_ENTRIES = [...BUILT_IN_EVENTS.filter((e) => !cmsSlugs.has(e.slug)), ...REMOTE_EVENTS].sort((a, b) =>
  String(a.start).localeCompare(String(b.start)),
)

/*
 * Roundtables are not events. They are closed-door, invitation-only sessions
 * hosted with a partner, and the business treats them as a separate thing, so
 * they stay out of EVENTS entirely: off the events listings, off the topic
 * pages, out of the calendar feed. They live at /roundtables/<slug> and are
 * listed on the CXO Roundtables page.
 *
 * They share the same shape and the same page template, because the
 * information on them is the same: date, city, venue, speakers, partners.
 */
export const EVENTS = ALL_ENTRIES.filter((e) => e.kind !== 'roundtable')
export const ROUNDTABLE_PAGES = ALL_ENTRIES.filter((e) => e.kind === 'roundtable')

/** Where a given entry's page lives. Events and roundtables are separate. */
export const eventPath = (e) => (e.kind === 'roundtable' ? `/roundtables/${e.slug}` : `/events/${e.slug}`)

/** Recent closed-door roundtables (from /roundtable.php). Shown as a record on the CXO Roundtables page. */
export const ROUNDTABLES = [
  { title: 'Cyber Resilience Without Compromise', partner: 'Rubrik', date: '2026-11-27', venue: 'The Ritz-Carlton', city: 'Bengaluru' },
  { title: 'Lead with AI. Secure with Orca.', partner: 'Orca Security', date: '2026-11-13', venue: 'Hilton Garden Inn', city: 'Mumbai' },
  { title: 'The Economics of Modern Infrastructure', partner: 'DevZero', date: '2026-10-30', venue: 'The Ritz-Carlton', city: 'Bengaluru' },
  { title: "Beyond OTP: Phishing-Resistant Identity Security for India's Financial Sector", partner: 'Yubico', date: '2026-10-09', venue: 'Novotel Mumbai International Airport', city: 'Mumbai' },
  { title: 'The Release Layer — A Bespoke Executive Experience', partner: 'LaunchDarkly', date: '2026-10-08', venue: 'The Ritz-Carlton', city: 'Bengaluru' },
  { title: 'The Exclusive Golf Retreat', partner: 'Proofpoint with St. Fox', date: '2026-09-25', venue: 'JW Marriott Bengaluru Prestige', city: 'Bengaluru' },
  { title: 'New Regime: Security Edition', partner: 'Snyk', date: '2026-09-18', venue: 'Hyatt Place Banjara Hills', city: 'Hyderabad' },
  { title: 'CXO Roundtable', partner: 'Snyk', date: '2026-08-21', venue: null, city: 'Delhi' },
  { title: 'CXO Roundtable', partner: 'Orca Security', date: '2026-08-14', venue: 'Taj Krishna', city: 'Hyderabad' },
  { title: 'Powering Enterprise Transformation with NVIDIA', partner: 'Digital Track & NVIDIA', date: '2026-07-17', venue: 'JW Marriott Juhu', city: 'Mumbai' },
  { title: 'CXO Roundtable', partner: 'Wiz with St. Fox', date: '2026-07-03', venue: 'The Lalit', city: 'Mumbai' },
  { title: 'Runtime Defender Tour', partner: 'Sysdig', date: '2026-07-01', venue: 'JW Marriott Aerocity', city: 'Delhi' },
  { title: 'Profitability of MSPs', partner: 'Acronis', date: '2026-06-04', venue: 'Novotel Mumbai International Airport', city: 'Mumbai' },
  { title: 'CXO Roundtable', partner: 'Last9', date: '2026-02-20', venue: null, city: 'Bengaluru' },
  { title: 'New Age of Cryptography', partner: 'iValue, Entrust & eMudhra', date: '2025-10-15', venue: 'JW Marriott', city: 'Bengaluru' },
  { title: 'Data to Power', partner: 'Dynatrace', date: '2025-08-13', venue: 'Hilton Bengaluru Embassy GolfLinks', city: 'Bengaluru' },
  { title: "Decoding Tomorrow's Threats Today", partner: 'Ping Identity & Inspirit Vision', date: '2025-07-24', venue: 'Hilton Manyata', city: 'Bengaluru' },
  { title: 'Cybersecurity in Third-Party Relationships', partner: 'RiskRecon by Mastercard & St. Fox', date: '2025-07-11', venue: 'The Westin Garden City', city: 'Mumbai' },
]

// ---------- Queries (swap these for CMS calls) ----------
export const eventTopics = (e) => e.topics || SERIES[e.series]?.topics || []
export const getEvent = (slug) => EVENTS.find((e) => e.slug === slug)
export const getRoundtable = (slug) => ROUNDTABLE_PAGES.find((e) => e.slug === slug)
/** Either kind, for the shared detail page. */
export const getEntry = (slug) => getEvent(slug) || getRoundtable(slug)
export const upcomingEvents = () => EVENTS.filter(isUpcoming).sort((a, b) => a.start.localeCompare(b.start))
export const pastEvents = () => EVENTS.filter((e) => !isUpcoming(e)).sort((a, b) => b.start.localeCompare(a.start))

/* Upcoming first, then most recent. Drives the CXO Roundtables page, so one
   published in /admin shows up there on its own. */
export const orderRoundtables = (entries) => [
  ...entries.filter(isUpcoming).sort((a, b) => a.start.localeCompare(b.start)),
  ...entries.filter((e) => !isUpcoming(e)).sort((a, b) => b.start.localeCompare(a.start)),
]

/**
 * The roundtable list as it would be if the CMS held `liveEntries`.
 *
 * Same rules as the build-time merge above, so a roundtable published since
 * the build lands in its proper place by date rather than tacked on the end.
 * Given null (the live fetch failed, or was never made) it answers with the
 * list the page was built with.
 */
export const mergeRoundtables = (liveEntries) => {
  if (!Array.isArray(liveEntries)) return allRoundtables()
  const live = new Set(liveEntries.map((e) => e.slug))
  const all = [...BUILT_IN_EVENTS.filter((e) => !live.has(e.slug)), ...liveEntries]
  return orderRoundtables(all.filter((e) => e.kind === 'roundtable'))
}

export const allRoundtables = () => [
  ...ROUNDTABLE_PAGES.filter(isUpcoming).sort((a, b) => a.start.localeCompare(b.start)),
  ...ROUNDTABLE_PAGES.filter((e) => !isUpcoming(e)).sort((a, b) => b.start.localeCompare(a.start)),
]
export const featuredEvent = () => upcomingEvents().find((e) => e.featured) || upcomingEvents().find((e) => e.kind === 'conference')
export const eventsByTopic = (topic) => EVENTS.filter((e) => eventTopics(e).includes(topic))
export const cities = () => [...new Set(EVENTS.map((e) => e.city))].sort()
export const relatedEvents = (event, n = 3) => {
  const up = upcomingEvents().filter((e) => e.slug !== event.slug)
  const same = up.filter((e) => e.series === event.series)
  const topic = up.filter((e) => e.series !== event.series && eventTopics(e).some((t) => eventTopics(event).includes(t)))
  return [...same, ...topic, ...up].filter((e, i, a) => a.indexOf(e) === i).slice(0, n)
}
export const nextInSeries = (event) => upcomingEvents().find((e) => e.series === event.series && e.slug !== event.slug)
