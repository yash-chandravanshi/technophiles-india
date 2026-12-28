import { upcomingEvents } from '../data/events'
import { Button } from '../components/ui'
import { EventGrid } from '../components/events'

export default function NotFound() {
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
