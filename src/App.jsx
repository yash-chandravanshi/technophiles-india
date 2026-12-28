import { useEffect, useRef } from 'react'
import { RouterProvider, useRouter } from './lib/router'
import { resolve } from './routes'
import { getMeta } from './seo'
import { trackPageView } from './lib/analytics'
import { Header, Footer } from './components/layout'
import Home from './pages/Home'
import About from './pages/About'
import WhatWeDo from './pages/WhatWeDo'
import Service from './pages/Service'
import Events from './pages/Events'
import EventDetail from './pages/EventDetail'
import Topic from './pages/Topic'
import SiliconVoices from './pages/SiliconVoices'
import Partners from './pages/Partners'
import Insights from './pages/Insights'
import Contact from './pages/Contact'
import { Privacy, Terms } from './pages/Legal'
import NotFound from './pages/NotFound'
import Calendar from './pages/Calendar'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'

const PAGES = {
  home: Home,
  about: About,
  whatWeDo: WhatWeDo,
  service: Service,
  events: Events,
  eventsPast: Events,
  calendar: Calendar,
  event: EventDetail,
  roundtable: EventDetail,
  topic: Topic,
  siliconVoices: SiliconVoices,
  partners: Partners,
  insights: Insights,
  blog: Blog,
  post: BlogPost,
  contact: Contact,
  privacy: Privacy,
  terms: Terms,
  notFound: NotFound,
}

function setMetaTag(name, content) {
  let el = document.head.querySelector(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function Shell() {
  const { path } = useRouter()
  const { page, params } = resolve(path)
  const meta = getMeta(path)
  const Page = PAGES[page]
  const main = useRef(null)
  const first = useRef(true)

  // Title, description, analytics and focus on client-side navigation.
  useEffect(() => {
    document.title = meta.title
    setMetaTag('description', meta.description)
    trackPageView(path, meta.title)
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
    main.current?.focus({ preventScroll: true })
  }, [path]) // eslint-disable-line react-hooks/exhaustive-deps

  /*
   * Reveal-on-scroll for elements marked .reveal (once each).
   *
   * The scan has to repeat as the DOM changes, not just when App renders. A
   * roundtable published since the last build is fetched by a child component,
   * so only that child re-renders: App's effect never runs again, nothing
   * observes the new card, and it stays at opacity 0 — in the page, hoverable
   * and clickable, but invisible. A MutationObserver catches those additions
   * whoever made them.
   */
  useEffect(() => {
    const SEL = '.reveal:not(.is-in)'
    if (!('IntersectionObserver' in window)) {
      const showAll = () => document.querySelectorAll(SEL).forEach((el) => el.classList.add('is-in'))
      showAll()
      const mo = new MutationObserver(showAll)
      mo.observe(document.body, { childList: true, subtree: true })
      return () => mo.disconnect()
    }

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in')
            io.unobserve(en.target)
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )
    // Observing an element twice is a no-op, so rescanning is safe.
    const scan = () => document.querySelectorAll(SEL).forEach((el) => io.observe(el))
    scan()

    /* Coalesce bursts of mutations into one scan per frame. */
    let queued = 0
    const mo = new MutationObserver(() => {
      if (queued) return
      queued = requestAnimationFrame(() => {
        queued = 0
        scan()
      })
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      if (queued) cancelAnimationFrame(queued)
      mo.disconnect()
      io.disconnect()
    }
  }, [])

  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          main.current?.focus()
        }}
        className="sr-only z-50 rounded-md bg-cobalt px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} className="outline-none">
        <Page key={path} params={params} meta={meta} path={path} />
      </main>
      <Footer />
    </>
  )
}

export default function App({ initialPath }) {
  return (
    <RouterProvider initialPath={initialPath}>
      <Shell />
    </RouterProvider>
  )
}
