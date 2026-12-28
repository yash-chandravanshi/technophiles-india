/**
 * Google Tag Manager / GA4 readiness. GTM is injected at build time when
 * VITE_GTM_ID is set (see vite.config.js). Pages push events to dataLayer;
 * configure GA4 tags and triggers inside GTM.
 */
export function track(event, params = {}) {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event, ...params })
}

export function trackPageView(path, title) {
  track('page_view', { page_path: path, page_title: title })
}
