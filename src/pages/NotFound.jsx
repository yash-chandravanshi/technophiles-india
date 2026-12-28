import { upcomingEvents } from '../data/events'
import { Button } from '../components/ui'
import { EventGrid } from '../components/events'

export default function NotFound() {
  /*
   * /admin is a separate application, built into dist/admin. The site's own dev
   * server knows nothing about it, so without this the admin panel looks
   * broken during development when it is simply somewhere else.
   */
  if (import.meta.env.DEV && typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
    return <AdminHint />
  }
  return (
    <>
      <section className="bg-surface pb-20 pt-40">
        <div className="wrap max-w-3xl">
          <p className="eyebrow text-brand">Page not found</p>
          <h1 className="condensed mt-4 text-6xl font-semibold sm:text-8xl">This room is empty.</h1>
          <p className="mt-6 text-lg text-muted">The page you were looking for has moved or no longer exists. These are good places to start instead.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/events">See upcoming events</Button>
            <Button to="/" variant="outline" icon={null}>Go to the homepage</Button>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2 className="text-3xl">Coming up next</h2>
          <div className="mt-8"><EventGrid events={upcomingEvents().filter((e) => e.kind === 'conference').slice(0, 3)} /></div>
        </div>
      </section>
    </>
  )
}

/* Development only. The built site serves the real Studio at /admin. */
function AdminHint() {
  return (
    <section className="bg-surface pb-20 pt-40">
      <div className="wrap max-w-3xl">
        <p className="eyebrow text-brand">Development</p>
        <h1 className="condensed mt-4 text-5xl font-semibold sm:text-6xl">The admin runs on its own server.</h1>
        <p className="mt-6 text-lg text-muted">
          Sanity Studio is a separate application, so this dev server does not serve it. Open a second
          terminal and start it:
        </p>
        <pre className="mt-6 overflow-x-auto rounded-lg bg-night p-5 text-sm text-white"><code>npm run dev:admin</code></pre>
        <p className="mt-6 text-lg text-muted">
          Then go to <a className="font-medium text-brand underline underline-offset-4" href="http://localhost:3333/admin/">localhost:3333/admin</a>.
        </p>
        <p className="mt-8 text-muted">
          On the deployed site none of this applies: <code className="rounded bg-raised px-1.5 py-0.5">npm run build</code> puts the
          Studio at <code className="rounded bg-raised px-1.5 py-0.5">/admin</code> on your own domain.
        </p>
        <p className="mt-8 text-sm text-muted">
          Nothing loading at all? Check that <code className="rounded bg-raised px-1.5 py-0.5">.env.local</code> exists in the project
          folder with <code className="rounded bg-raised px-1.5 py-0.5">VITE_SANITY_PROJECT_ID</code> in it. Editing
          <code className="rounded bg-raised px-1.5 py-0.5"> .env.example</code> has no effect: it is only a template.
        </p>
      </div>
    </section>
  )
}
