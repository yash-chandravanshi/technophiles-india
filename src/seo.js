import { SITE } from './data/site'
import { calendarEvents, calendarFaqs } from './lib/calendar'
import { EVENTS, SERIES, getEvent, getRoundtable, upcomingEvents, eventsByTopic } from './data/events'
import { SERVICES, TOPIC_PAGES, FAQ_GENERAL, EPISODES, POSTS, getPost } from './data/content'
import { formatDate, isUpcoming } from './lib/format'
import { resolve } from './routes'

const abs = (path) => `${SITE.url}${path === '/' ? '' : path}`

// ---------- Structured data (schema.org) ----------
const ORG_ID = `${SITE.url}/#organization`

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE.name,
  url: SITE.url,
  logo: SITE.logo ? abs(SITE.logo) : undefined,
  description: SITE.description,
  slogan: SITE.tagline,
  email: SITE.email,
  telephone: SITE.phone,
  founder: { '@type': 'Person', name: SITE.founder.name, jobTitle: SITE.founder.title },
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.city,
    addressRegion: SITE.address.region,
    postalCode: SITE.address.postalCode,
    addressCountry: SITE.address.country,
  },
  areaServed: { '@type': 'Country', name: 'India' },
  knowsAbout: ['Technology conferences', 'CIO events', 'CISO events', 'DevOps events', 'CXO roundtables', 'Business events in India', 'Artificial intelligence', 'Cybersecurity', 'Global Capability Centres'],
  sameAs: SITE.social.map((s) => s.url),
})

const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE.url}/#website`,
  url: SITE.url,
  name: SITE.name,
  publisher: { '@id': ORG_ID },
  inLanguage: 'en-IN',
})

const breadcrumbLd = (crumbs) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
})

const faqLd = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})

export function eventLd(e) {
  const s = SERIES[e.series]
  return {
    '@context': 'https://schema.org',
    '@type': 'BusinessEvent',
    name: e.title,
    description: `${s.summary} ${formatDate(e.start, e.end, { long: true })}, ${e.city}.`,
    startDate: e.start,
    endDate: e.end || e.start,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: e.venue ? `${e.venue}, ${e.city}` : e.city,
      address: { '@type': 'PostalAddress', addressLocality: e.city, addressCountry: 'IN' },
    },
    image: [abs(SITE.ogImage)],
    url: abs(`/events/${e.slug}`),
    organizer: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    ...(e.partners.length ? { sponsor: e.partners.map((name) => ({ '@type': 'Organization', name })) } : {}),
    audience: { '@type': 'BusinessAudience', audienceType: e.audience || s.audience },
    inLanguage: 'en-IN',
  }
}

const itemListLd = (events, name) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  itemListElement: events.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/events/${e.slug}`), name: e.title })),
})

/** Generated, always-current answer for topic FAQs ("What are the upcoming DevOps events in India?"). */
export function upcomingAnswer(topicKey) {
  const list = eventsByTopic(topicKey).filter(isUpcoming).sort((a, b) => a.start.localeCompare(b.start))
  if (!list.length) return 'New dates will be announced soon. Contact Technophiles India to be notified.'
  return `Technophiles India’s upcoming events in this area are ${list
    .map((e) => `${e.title} (${e.city}, ${formatDate(e.start, e.end)})`)
    .join('; ')}.`
}

export function topicFaqs(topicKey) {
  const t = TOPIC_PAGES[topicKey]
  return [
    [`What are the upcoming ${t.h1.replace(/ in India$/, '')} in India?`, upcomingAnswer(topicKey)],
    ['Who organises these events?', 'Technophiles India, a Mumbai-based technology events and community company that connects India’s technology leaders through conferences, awards, CXO roundtables and bespoke experiences.'],
    ['How do I attend?', 'Open an event page and register. Roundtables are invitation-only; request an invitation from the event page.'],
  ]
}

// ---------- Per-route meta ----------
const t = (s) => `${s} | Technophiles India`

export function getMeta(path) {
  const { page, params } = resolve(path)
  const crumbs = [{ name: 'Home', path: '/' }]
  let meta = { title: '', description: SITE.description, path, ld: [], type: 'website' }

  switch (page) {
    case 'home':
      meta.title = 'Technophiles India — Technology Conferences, CIO, CISO & DevOps Events in India'
      meta.description = 'Technophiles India brings technology leaders together through conferences, awards, CXO roundtables and the Silicon Voices podcast. CIO, CISO, DevOps, AI and GCC events in Mumbai, Bengaluru, Delhi and beyond.'
      meta.ld = [organizationLd(), websiteLd(), itemListLd(upcomingEvents().slice(0, 8), 'Upcoming technology events in India')]
      break
    case 'about':
      meta.title = t('About Us — India’s Technology Leadership Community')
      meta.description = 'Technophiles India curates conferences, awards and closed-door roundtables where India’s CIOs, CTOs and CISOs connect. Our story, vision and leadership team.'
      crumbs.push({ name: 'About Us', path })
      meta.ld = [organizationLd()]
      break
    case 'whatWeDo':
      meta.title = t('What We Do — Conferences, CXO Roundtables & Bespoke Experiences')
      meta.description = 'Conferences and awards, CXO roundtables, bespoke corporate experiences, delegate acquisition and audience engagement for brands that want to reach India’s technology leaders.'
      crumbs.push({ name: 'What We Do', path })
      break
    case 'service': {
      const s = SERVICES.find((x) => x.slug === params.slug)
      meta.title = t(`${s.title} in India`)
      meta.description = `${s.short} ${s.intro.split('. ')[0]}.`.slice(0, 300)
      crumbs.push({ name: 'What We Do', path: '/what-we-do' }, { name: s.title, path })
      meta.ld = [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: s.title,
          description: s.intro,
          provider: { '@id': ORG_ID, '@type': 'Organization', name: SITE.name },
          areaServed: { '@type': 'Country', name: 'India' },
        },
        faqLd(s.faq),
      ]
      break
    }
    case 'events':
    case 'eventsPast': {
      const past = page === 'eventsPast'
      meta.title = past ? t('Past Events — Technology Conferences & Roundtables') : t('Upcoming Technology & Business Events in India 2027')
      meta.description = past
        ? 'Past Technophiles India events: The CIO Collective, Dine with DevOps, Sundowner with DevOps, Dine with AlphaSec, India GCC Connect and more.'
        : 'Upcoming technology and business conferences in India for CIOs, CISOs, DevOps, AI and GCC leaders — dates, cities and registration.'
      crumbs.push({ name: 'Events', path: '/events' })
      if (past) crumbs.push({ name: 'Past events', path })
      meta.ld = [itemListLd(past ? EVENTS.filter((e) => !isUpcoming(e)) : upcomingEvents(), meta.title), ...(past ? [] : [faqLd(FAQ_GENERAL)])]
      break
    }
    case 'calendar': {
      const list = calendarEvents()
      meta.title = t('Event Calendar 2027 — CIO, CISO, DevOps, AI & GCC Events in India')
      meta.description = `Technophiles India’s 2027 event calendar: ${list.length} technology conferences for CIOs, CISOs, DevOps, AI and GCC leaders in ${[...new Set(list.map((e) => e.city))].join(', ')}. Add it to Google Calendar, Apple Calendar or Outlook with reminders.`
      crumbs.push({ name: 'Events', path: '/events' }, { name: 'Event Calendar 2027', path })
      meta.ld = [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Technophiles India Event Calendar 2027',
          itemListElement: list.map((e, i) => {
            const { '@context': _ctx, ...item } = eventLd(e)
            return { '@type': 'ListItem', position: i + 1, item }
          }),
        },
        faqLd(calendarFaqs()),
      ]
      break
    }
    case 'roundtable': {
      const e = getRoundtable(params.slug)
      /* Published since the build: the browser will fetch it. Give the tab
         something sensible meanwhile instead of an empty title. */
      if (!e) {
        meta.title = t('CXO Roundtable')
        meta.noindex = true
        crumbs.push(
          { name: 'What We Do', path: '/what-we-do' },
          { name: 'CXO Roundtables', path: '/what-we-do/cxo-roundtables' },
        )
        break
      }
      const when = formatDate(e.start, e.end)
      meta.title = t(`${e.title} — CXO Roundtable, ${e.city}`)
      meta.description = (
        e.summary ||
        `A closed-door, invitation-only roundtable for senior technology leaders. ${when}, ${e.venue ? `${e.venue}, ` : ''}${e.city}.`
      ).slice(0, 300)
      if (e.image || e.hero) meta.image = e.image || e.hero
      crumbs.push(
        { name: 'What We Do', path: '/what-we-do' },
        { name: 'CXO Roundtables', path: '/what-we-do/cxo-roundtables' },
        { name: e.title, path },
      )
      meta.ld = [
        {
          '@context': 'https://schema.org',
          '@type': 'Event',
          name: e.title,
          description: e.summary || undefined,
          startDate: e.start,
          ...(e.end ? { endDate: e.end } : {}),
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          eventStatus: 'https://schema.org/EventScheduled',
          location: {
            '@type': 'Place',
            name: e.venue || e.city,
            address: { '@type': 'PostalAddress', addressLocality: e.city, addressCountry: 'IN' },
          },
          organizer: { '@id': ORG_ID },
          url: abs(`/roundtables/${e.slug}`),
          ...(e.image || e.hero ? { image: e.image || e.hero } : {}),
          isAccessibleForFree: false,
        },
      ]
      break
    }
    case 'event': {
      const e = getEvent(params.slug)
      const when = formatDate(e.start, e.end)
      meta.title = t(`${e.title} — ${e.city}, ${when}`)
      meta.description = `${e.title}: ${SERIES[e.series].summary} ${when}, ${e.venue ? `${e.venue}, ` : ''}${e.city}.`.slice(0, 300)
      meta.type = 'event'
      crumbs.push({ name: 'Events', path: isUpcoming(e) ? '/events' : '/events/past' }, { name: e.title, path })
      meta.ld = [eventLd(e)]
      break
    }
    case 'topic': {
      const tp = TOPIC_PAGES[params.topic]
      meta.title = t(tp.title)
      meta.description = tp.description
      crumbs.push({ name: 'Events', path: '/events' }, { name: tp.h1, path })
      const list = eventsByTopic(params.topic).filter(isUpcoming)
      meta.ld = [itemListLd(list, tp.h1), faqLd(topicFaqs(params.topic))]
      break
    }
    case 'siliconVoices':
      meta.title = t('Silicon Voices — Conversations with India’s Technology Leaders')
      meta.description = 'Silicon Voices is Technophiles India’s video podcast: real conversations with CIOs, CISOs and engineering leaders on AI, cybersecurity, DevOps and leadership.'
      crumbs.push({ name: 'Silicon Voices', path })
      meta.ld = [
        {
          '@context': 'https://schema.org',
          '@type': 'CreativeWorkSeries',
          name: 'Silicon Voices',
          description: meta.description,
          publisher: { '@id': ORG_ID, '@type': 'Organization', name: SITE.name },
          hasPart: EPISODES.map((ep) => ({ '@type': 'CreativeWork', name: `${ep.title} — ${ep.guest}`, url: `https://www.youtube.com/watch?v=${ep.id}` })),
        },
      ]
      break
    case 'partners':
      meta.title = t('Partners & Sponsorship — Reach India’s Technology Leaders')
      meta.description = 'Partner with Technophiles India: conference sponsorship, awards, CXO roundtable hosting, exhibit spaces and podcast partnerships with India’s CIOs, CISOs and engineering leaders.'
      crumbs.push({ name: 'Our Partners', path })
      break
    case 'insights':
      meta.title = t('Insights & Media — News and Event Highlights')
      meta.description = 'Technophiles India in the news — The Economic Times, ANI, Business Standard, Republic World — plus event highlights and Silicon Voices episodes.'
      crumbs.push({ name: 'Insights & Media', path })
      break
    case 'blog':
      meta.title = t('Blog — Notes on Technology Leadership in India')
      meta.description =
        'Writing from Technophiles India on what CIOs, CISOs, DevOps and GCC leaders are working through: AI, cybersecurity, platform engineering and the business of technology.'
      crumbs.push({ name: 'Blog', path })
      if (POSTS.length) {
        meta.ld = [
          {
            '@context': 'https://schema.org',
            '@type': 'Blog',
            '@id': `${SITE.url}/blog#blog`,
            name: `${SITE.name} Blog`,
            url: abs('/blog'),
            publisher: { '@id': ORG_ID },
            blogPost: POSTS.slice(0, 20).map((p) => ({
              '@type': 'BlogPosting',
              headline: p.title,
              url: abs(`/blog/${p.slug}`),
              datePublished: p.publishedAt,
              ...(p.author?.name ? { author: { '@type': 'Person', name: p.author.name } } : {}),
            })),
          },
        ]
      }
      break
    case 'post': {
      const post = getPost(params.slug)
      if (!post) {
        meta.title = t('Blog')
        meta.noindex = true
        crumbs.push({ name: 'Blog', path: '/blog' })
        break
      }
      /* Each falls back to the real content, so a post written without
         touching the Search & sharing tab is still correct. */
      meta.title = t(post.metaTitle || post.title)
      meta.description = post.metaDescription || post.excerpt || meta.description
      if (post.cover) meta.image = post.cover
      if (post.canonicalUrl) meta.canonical = post.canonicalUrl
      if (post.noindex) meta.noindex = true
      if (post.keywords?.length) meta.keywords = post.keywords
      /* Tags are the field that does something: LinkedIn and Facebook read
         article:tag, and Google takes them as the article's subject. */
      if (post.tags?.length) meta.tags = post.tags
      meta.type = 'article'
      crumbs.push({ name: 'Blog', path: '/blog' }, { name: post.title, path })
      meta.ld = [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt || undefined,
          url: abs(`/blog/${post.slug}`),
          datePublished: post.publishedAt,
          dateModified: post.updatedAt || post.publishedAt,
          ...(post.tags?.length ? { keywords: post.tags.join(', ') } : {}),
          ...(post.cover ? { image: post.cover } : {}),
          ...(post.author?.name
            ? { author: { '@type': 'Person', name: post.author.name, ...(post.author.role ? { jobTitle: post.author.role } : {}) } }
            : { author: { '@id': ORG_ID } }),
          publisher: { '@id': ORG_ID },
          mainEntityOfPage: { '@type': 'WebPage', '@id': abs(`/blog/${post.slug}`) },
        },
      ]
      if (post.faq?.length) {
        meta.ld.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faq.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        })
      }
      break
    }
    case 'contact':
      meta.title = t('Contact Us — Mumbai')
      meta.description = `Contact Technophiles India in Andheri West, Mumbai. Email ${SITE.email} or call ${SITE.phone} for events, partnerships and sponsorship.`
      crumbs.push({ name: 'Contact Us', path })
      meta.ld = [{ ...organizationLd(), '@type': ['Organization', 'LocalBusiness'] }]
      break
    case 'privacy':
      meta.title = t('Privacy Policy')
      crumbs.push({ name: 'Privacy Policy', path })
      break
    case 'terms':
      meta.title = t('Terms & Conditions')
      crumbs.push({ name: 'Terms & Conditions', path })
      break
    default:
      meta.title = t('Page not found')
      meta.noindex = true
  }

  if (crumbs.length > 1) meta.ld.push(breadcrumbLd(crumbs))
  meta.crumbs = crumbs
  return meta
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Head tags for the prerendered HTML. */
export function renderHead(meta) {
  const url = abs(meta.path)
  /* A page can set its own share image (a blog post uses its cover). Sanity
     returns absolute CDN urls, files in public/ are relative, so only the
     relative ones need the site prefix. */
  const image = meta.image ? (/^https?:\/\//.test(meta.image) ? meta.image : abs(meta.image)) : abs(SITE.ogImage)
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    /* A canonical set on the post wins: it says this text was first published
       elsewhere, so the two copies do not compete in search. */
    meta.noindex
      ? '<meta name="robots" content="noindex" />'
      : `<link rel="canonical" href="${esc(meta.canonical || url)}" />`,
    meta.keywords?.length ? `<meta name="keywords" content="${esc(meta.keywords.join(', '))}" />` : '',
    /* One article:tag per tag, which is the shape the social crawlers expect. */
    ...(meta.tags || []).map((tag) => `<meta property="article:tag" content="${esc(tag)}" />`),
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:type" content="${meta.type === 'article' ? 'article' : 'website'}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta property="og:locale" content="en_IN" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...meta.ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`),
  ]
  return tags.join('\n    ')
}
