import { SITE } from '../data/site'
import { PageHero, PlaceholderNote } from '../components/ui'

function LegalPage({ meta, title, sections }) {
  return (
    <>
      <PageHero crumbs={meta.crumbs} eyebrow="Legal" title={title} />
      <section className="section pt-12">
        <div className="wrap">
          <PlaceholderNote>Template text — have this reviewed by your legal counsel before launch.</PlaceholderNote>
          <div className="prose-tp mt-10 grid gap-8">
            {sections.map(([h, p]) => (
              <div key={h}>
                <h2 className="text-2xl">{h}</h2>
                <p className="mt-3 text-muted">{p}</p>
              </div>
            ))}
            <p className="text-muted">Questions: <a className="text-brand underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
          </div>
        </div>
      </section>
    </>
  )
}

export function Privacy({ meta }) {
  return (
    <LegalPage
      meta={meta}
      title="Privacy Policy"
      sections={[
        ['What we collect', 'When you register for an event or send an enquiry, we collect the details you provide: your name, work email, company, job title and, optionally, your phone number and message.'],
        ['How we use it', 'To confirm registrations, manage event attendance, reply to enquiries and, where you have agreed, share information about future events.'],
        ['Sharing', 'For partner-hosted events, registration details may be shared with the host partner. We do not sell personal data.'],
        ['Analytics', 'We use analytics tools to understand how the site is used. You can control cookies through your browser settings.'],
        ['Your rights', 'You can ask us to access, correct or delete your personal data at any time by emailing us.'],
      ]}
    />
  )
}

export function Terms({ meta }) {
  return (
    <LegalPage
      meta={meta}
      title="Terms & Conditions"
      sections={[
        ['Event registration', 'Registration is subject to confirmation. Technophiles India may decline or cancel a registration at its discretion.'],
        ['Changes to events', 'Dates, venues, speakers and agendas may change. Registered attendees will be informed of material changes.'],
        ['Photography', 'Events may be photographed and filmed. By attending, you agree that images may be used in Technophiles India communications.'],
        ['Website content', 'Content on this site belongs to Technophiles India or its partners and may not be reproduced without permission.'],
      ]}
    />
  )
}
