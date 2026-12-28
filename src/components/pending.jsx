/*
 * The brief moment between "this page was not in the last build" and knowing
 * whether it exists at all.
 *
 * A roundtable published five minutes ago has no prerendered HTML, so the
 * server hands back a shell and the browser asks Sanity. That takes a few
 * hundred milliseconds. Showing a 404 during it would be wrong, and showing
 * nothing looks broken, so the page shows its own shape instead.
 */
export function PagePending({ label = 'Loading' }) {
  return (
    <div className="relative overflow-hidden border-b border-line bg-paper pt-32 pb-20 lg:pt-40 lg:pb-28">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-2 bg-cobalt" />
      <div className="wrap">
        <p className="eyebrow text-muted">{label}</p>
        <p role="status" aria-live="polite" className="sr-only">
          Loading this page.
        </p>
        <div aria-hidden="true">
          <div className="mt-6 h-10 w-3/4 max-w-[26ch] animate-pulse rounded bg-surface" />
          <div className="mt-4 h-10 w-1/2 max-w-[18ch] animate-pulse rounded bg-surface" />
          <div className="mt-9 h-4 w-full max-w-[52ch] animate-pulse rounded bg-surface" />
          <div className="mt-3 h-4 w-5/6 max-w-[46ch] animate-pulse rounded bg-surface" />
        </div>
      </div>
    </div>
  )
}
