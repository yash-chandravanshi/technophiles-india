import { useState } from 'react'
import { Mail, Phone, MapPin } from 'lucide-react'
import { SITE } from '../data/site'
import { upcomingEvents } from '../data/events'
import { PageHero, Eyebrow, cx } from '../components/ui'
import { EnquiryForm } from '../components/forms'
import { MapEmbed } from '../components/media'

const TABS = [
  { id: 'general', label: 'General enquiry', intro: 'Questions about attending, our events or anything else.' },
  { id: 'partnership', label: 'Partnership', intro: 'Roundtables, bespoke experiences, delegate acquisition and long-term collaborations.' },
  { id: 'sponsorship', label: 'Event sponsorship', intro: 'Sponsor a specific conference or award night on the 2027 calendar.' },
]

export default function Contact({ meta }) {
  const [tab, setTab] = useState('general')
  const events = upcomingEvents().filter((e) => e.kind === 'conference').map((e) => e.title)
  const onKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab)
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const n = (i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length
      setTab(TABS[n].id)
      document.getElementById(`tab-${TABS[n].id}`)?.focus()
    }
  }
  const current = TABS.find((t) => t.id === tab)

  return (
    <>
      <PageHero crumbs={meta.crumbs} eyebrow="Contact us" title="Let’s talk." intro="Whether you want to attend, partner or host something new, our team in Mumbai will get back to you." />

      <section aria-label="Contact details and forms" className="section pt-12 lg:pt-16">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <address className="grid gap-8 not-italic">
              <div>
                <Eyebrow>Email</Eyebrow>
                <a href={`mailto:${SITE.email}`} className="mt-2 inline-flex items-center gap-2 text-lg text-ink hover:text-brand"><Mail className="size-5 text-brand" aria-hidden="true" />{SITE.email}</a>
              </div>
              <div>
                <Eyebrow>Phone</Eyebrow>
                <a href={SITE.phoneHref} className="mt-2 inline-flex items-center gap-2 text-lg text-ink hover:text-brand"><Phone className="size-5 text-brand" aria-hidden="true" />{SITE.phone}</a>
              </div>
              <div>
                <Eyebrow>Office</Eyebrow>
                <p className="mt-2 flex items-start gap-2 text-ink"><MapPin className="mt-1 size-5 shrink-0 text-brand" aria-hidden="true" /><span>{SITE.address.street},<br />{SITE.address.city}, {SITE.address.region} {SITE.address.postalCode}</span></p>
              </div>
              <div>
                <Eyebrow>Follow</Eyebrow>
                <ul className="mt-2 grid gap-1">
                  {SITE.social.map((s) => <li key={s.name}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-brand underline-offset-4 hover:underline">{s.name} ↗</a></li>)}
                </ul>
              </div>
            </address>
          </div>

          <div className="lg:col-span-8">
            <div role="tablist" aria-label="Enquiry type" className="flex flex-wrap gap-1 rounded-3xl border border-line bg-surface p-1 sm:rounded-full" onKeyDown={onKey}>
              {TABS.map((t) => (
                <button
                  key={t.id}
                  id={`tab-${t.id}`}
                  role="tab"
                  type="button"
                  aria-selected={tab === t.id}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={tab === t.id ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  className={cx('inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors duration-150', tab === t.id ? 'bg-paper text-brand shadow-sm' : 'text-muted hover:text-ink')}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-6 rounded-lg border border-line p-6 sm:p-10">
              <h2 className="text-2xl">{current.label}</h2>
              <p className="mt-1 text-muted">{current.intro}</p>
              <div className="mt-8">
                <EnquiryForm key={tab} type={tab} events={events} id={`contact-${tab}`} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Map" className="pb-20 lg:pb-28">
        <div className="wrap">
          <MapEmbed className="h-80 lg:h-[28rem]" />
        </div>
      </section>
    </>
  )
}
