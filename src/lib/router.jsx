import { createContext, useCallback, useContext, useEffect, useState } from 'react'

/**
 * Tiny router with two modes:
 *  - "history" (production): real URLs like /events/the-cio-collective-iii-2027,
 *    prerendered to static HTML for SEO.
 *  - "hash" (claude.ai preview): #events--the-cio-collective-iii-2027, because the
 *    preview host only passes plain #names.
 * Swap for React Router / Next.js later without touching pages: they only use <Link> and useRouter().
 */
export const MODE = import.meta.env.VITE_ROUTER === 'hash' ? 'hash' : 'history'
export const IS_PREVIEW = import.meta.env.VITE_PREVIEW === 'true'

export function href(path) {
  if (MODE !== 'hash') return path
  const clean = path.replace(/^\//, '').replace(/\/$/, '')
  return clean ? `#${clean.replaceAll('/', '--')}` : '#home'
}

function pathFromHash(hash) {
  const h = decodeURIComponent(hash.replace(/^#/, ''))
  if (!h || h === 'home') return '/'
  return `/${h.replaceAll('--', '/')}`
}

export function currentPath() {
  if (typeof window === 'undefined') return '/'
  if (MODE === 'hash') return pathFromHash(window.location.hash)
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

const RouterContext = createContext({ path: '/', navigate: () => {} })

export function RouterProvider({ initialPath, children }) {
  const [path, setPath] = useState(() => initialPath ?? currentPath())

  useEffect(() => {
    const onChange = () => setPath(currentPath())
    const evt = MODE === 'hash' ? 'hashchange' : 'popstate'
    window.addEventListener(evt, onChange)
    return () => window.removeEventListener(evt, onChange)
  }, [])

  const navigate = useCallback((to) => {
    if (MODE === 'hash') {
      window.location.hash = href(to).slice(1)
      return
    }
    if (to !== window.location.pathname) window.history.pushState({}, '', to)
    setPath(to)
  }, [])

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>
}

export const useRouter = () => useContext(RouterContext)

const EXTERNAL = /^(https?:|mailto:|tel:)/

export function Link({ to, children, onClick, newTab, ...rest }) {
  const { navigate } = useRouter()
  if (EXTERNAL.test(to)) {
    const web = to.startsWith('http')
    return (
      <a
        href={to}
        {...(web || newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        onClick={onClick}
        {...rest}
      >
        {children}
      </a>
    )
  }
  return (
    <a
      href={href(to)}
      onClick={(e) => {
        onClick?.(e)
        if (MODE !== 'history' || e.defaultPrevented) return
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        navigate(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}

/** Scroll to an element on the current page without touching the URL (works in both modes). */
export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  const focusable = el.querySelector('input, select, textarea, button')
  if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 300)
}
