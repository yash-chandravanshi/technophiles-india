import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { getMeta, renderHead } from './seo'
import { allPaths } from './routes'
import { EVENTS, SERIES, upcomingEvents } from './data/events'
import { SITE } from './data/site'
import { SERVICES, EPISODES, FAQ_GENERAL } from './data/content'
import { formatDate } from './lib/format'

export function render(path) {
  const html = renderToString(
    <StrictMode>
      <App initialPath={path} />
    </StrictMode>,
  )
  return { html, head: renderHead(getMeta(path)), noindex: !!getMeta(path).noindex }
}

export { allPaths }
export { calendarFiles } from './lib/calendar'

/** llms.txt — a plain-language map of the site for AI assistants and answer engines. */
export function llmsTxt() {
  const up = upcomingEvents()
  return `# ${SITE.name}

> ${SITE.name} is a Mumbai-based technology events and community company. It runs technology conferences, awards, closed-door CXO roundtables, bespoke corporate experiences and the Silicon Voices video podcast, connecting CIOs, CTOs, CISOs, DevOps and engineering leaders, AI and data leaders and Global Capability Centre (GCC) heads across 12+ Indian cities.

- Website: ${SITE.url}
- Email: ${SITE.email}
- Phone: ${SITE.phone}
- Office: ${SITE.address.street}, ${SITE.address.city} ${SITE.address.postalCode}, India
- Scale: 100+ events, 5,000+ technology leaders engaged, 2,000+ technology brands, 15+ sectors, 12+ cities

## Upcoming events
${up.map((e) => `- [${e.title}](${SITE.url}/events/${e.slug}): ${formatDate(e.start, e.end)}, ${e.city}. ${SERIES[e.series].summary}`).join('\n')}

## Event series
${Object.values(SERIES).filter((s) => s.name !== 'CXO Roundtable').map((s) => `- ${s.name}: ${s.summary} Audience: ${s.audience}.`).join('\n')}

## Services
${SERVICES.map((s) => `- [${s.title}](${SITE.url}/what-we-do/${s.slug}): ${s.short}`).join('\n')}

## Event calendar 2027
- [Event Calendar 2027](${SITE.url}/event-calendar-2027): every Technophiles India conference in 2027 by track (CIO, DevOps, CISO, AI, GCC).
- iCalendar feed (all events): ${SITE.url}/calendar/technophiles-india-2027.ics

## Event topics
- [DevOps events in India](${SITE.url}/devops-events)
- [CIO events in India](${SITE.url}/cio-events)
- [CISO and cybersecurity events in India](${SITE.url}/ciso-events)
- [AI and data events in India](${SITE.url}/ai-events)
- [GCC leadership events in India](${SITE.url}/gcc-events)

## Silicon Voices (video podcast)
${EPISODES.slice(0, 8).map((ep) => `- ${ep.title} — ${ep.guest}, ${ep.role}: https://www.youtube.com/watch?v=${ep.id}`).join('\n')}

## Past events
${EVENTS.filter((e) => !up.includes(e)).map((e) => `- [${e.title}](${SITE.url}/events/${e.slug}): ${formatDate(e.start, e.end)}, ${[e.venue, e.city].filter(Boolean).join(', ')}`).join('\n')}

## FAQ
${FAQ_GENERAL.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}
`
}
