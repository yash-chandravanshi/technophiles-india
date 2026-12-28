import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import { useForm, rules, submitForm } from '../lib/forms'
import { SITE } from '../data/site'
import { Link } from '../lib/router'
import { cx } from './ui'

/* ---------- Field primitives ---------- */
const control =
  'block w-full rounded-sm border bg-paper px-3.5 text-base text-ink transition-colors duration-150 placeholder:text-muted/70 focus:outline-2 focus:outline-offset-0 focus:outline-brand'

export function Field({ label, hint, optional, error, as = 'input', options, className, ...props }) {
  const describedBy = `${props.id}-msg`
  const C = as
  return (
    <div className={className}>
      <label htmlFor={props.id} className="mb-1.5 flex items-baseline justify-between gap-3 text-sm font-medium text-ink">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-muted">Optional</span>}
      </label>
      {as === 'select' ? (
        <select {...props} aria-invalid={error ? 'true' : undefined} aria-describedby={hint || error ? describedBy : undefined} className={cx(control, 'h-12 pr-8', error ? 'border-danger' : 'border-field')}>
          <option value="">Select…</option>
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ) : (
        <C
          {...props}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={hint || error ? describedBy : undefined}
          className={cx(control, as === 'textarea' ? 'min-h-32 py-3' : 'h-12', error ? 'border-danger' : 'border-field')}
        />
      )}
      {error ? (
        <p id={describedBy} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm text-danger">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={describedBy} className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  )
}

function SubmitButton({ status, children, variant = 'primary' }) {
  const busy = status === 'submitting'
  return (
    <button
      type="submit"
      aria-busy={busy}
      className={cx(
        'inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 font-medium transition-colors duration-150 sm:w-auto',
        variant === 'light' ? 'bg-volt text-night hover:bg-white' : 'bg-cobalt text-white hover:bg-cobalt-hover',
      )}
    >
      {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {busy ? 'Sending…' : children}
    </button>
  )
}

function Outcome({ result, name, onReset, successText }) {
  const first = (name || '').trim().split(/\s+/)[0]
  if (!result?.sent) {
    return (
      <div role="status" className="rounded-md border border-dashed border-brand/40 bg-surface p-5">
        <p className="font-medium text-ink">Your details look good, {first || 'thank you'}.</p>
        <p className="mt-1 text-sm text-muted">
          This form isn’t connected yet, so nothing was sent. Set <code className="text-xs">VITE_FORM_ENDPOINT</code> to deliver submissions to your CRM. Until then, email{' '}
          <a className="text-brand underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>.
        </p>
        <button type="button" onClick={onReset} className="mt-3 text-sm font-medium text-brand underline-offset-4 hover:underline">Start a new form</button>
      </div>
    )
  }
  return (
    <div role="status" className="rounded-md border border-success/30 bg-paper p-5">
      <p className="flex items-center gap-2 font-medium text-ink">
        <CircleCheck className="size-5 text-success" aria-hidden="true" /> Thank you, {first}.
      </p>
      <p className="mt-1 text-sm text-muted">{successText}</p>
    </div>
  )
}

function Failure() {
  return (
    <p role="alert" className="flex items-start gap-2 rounded-md border border-danger/30 bg-paper p-4 text-sm text-ink">
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
      <span>
        We couldn’t send your details just now. Your answers are still here — try again, or email{' '}
        <a className="text-brand underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </span>
    </p>
  )
}

/* ---------- Event registration ---------- */
export function RegistrationForm({ event, compact, id = 'register' }) {
  const invite = event.kind === 'roundtable'
  const form = useForm({
    id: `${id}-${event.slug}`,
    fields: {
      fullName: { validate: rules.required('Full name') },
      email: { validate: rules.email },
      company: { validate: rules.required('Company') },
      jobTitle: { validate: rules.required('Job title') },
      phone: { validate: rules.phoneOptional },
    },
    onValid: (v) => submitForm(invite ? 'roundtable_invitation' : 'event_registration', { ...v, event: event.title, eventSlug: event.slug }),
  })

  if (form.status === 'done')
    return (
      <Outcome
        result={form.result}
        name={form.values.fullName}
        onReset={form.reset}
        successText={invite ? 'We’ve received your request and will confirm your invitation by email.' : 'We’ve received your registration. Our team will confirm your seat by email.'}
      />
    )

  return (
    <form noValidate onSubmit={form.handleSubmit} className="grid gap-4" aria-label={`${invite ? 'Request an invitation to' : 'Register for'} ${event.title}`}>
      <Field label="Full name" autoComplete="name" {...form.bind('fullName')} />
      <Field label="Work email" type="email" autoComplete="email" inputMode="email" hint={compact ? undefined : 'We’ll send your confirmation here.'} {...form.bind('email')} />
      <div className={cx('grid gap-4', !compact && 'sm:grid-cols-2')}>
        <Field label="Company" autoComplete="organization" {...form.bind('company')} />
        <Field label="Job title" autoComplete="organization-title" {...form.bind('jobTitle')} />
      </div>
      {!compact && <Field label="Mobile number" type="tel" optional autoComplete="tel" inputMode="tel" {...form.bind('phone')} />}
      {form.status === 'failed' && <Failure />}
      <div className="flex flex-col gap-3 pt-1">
        <SubmitButton status={form.status}>{invite ? 'Request an invitation' : 'Register now'}</SubmitButton>
        <p className="text-xs text-muted">
          By registering you agree to be contacted about this event. See our <Link to="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
    </form>
  )
}

/* ---------- Enquiry forms (contact, partnership, sponsorship, guest) ---------- */
export const INTERESTS = ['Conference sponsorship', 'Awards partnership', 'Hosting a CXO roundtable', 'Bespoke experience', 'Delegate acquisition', 'Audience & engagement solutions', 'Silicon Voices', 'Something else']

const FORMS = {
  general: { submit: 'Send message', success: 'We’ve received your message and will reply by email.' },
  partnership: { submit: 'Send partnership enquiry', success: 'Our partnerships team will be in touch by email.' },
  sponsorship: { submit: 'Send sponsorship enquiry', success: 'Our partnerships team will send the sponsorship options for this event.' },
  guest: { submit: 'Suggest a guest', success: 'Thanks for the suggestion. The Silicon Voices team will reach out if it’s a fit.' },
}

export function EnquiryForm({ type = 'general', events = [], defaultInterest = '', id }) {
  const fid = id || `enquiry-${type}`
  const fields = {
    fullName: { validate: rules.required('Full name') },
    email: { validate: rules.email },
    company: { validate: type === 'general' ? undefined : rules.required('Company') },
    ...(type === 'partnership' ? { interest: { initial: defaultInterest, validate: rules.choose('what you are interested in') } } : {}),
    ...(type === 'sponsorship' ? { event: { validate: rules.choose('an event') } } : {}),
    ...(type === 'guest' ? { role: { validate: rules.required('Role') } } : {}),
    phone: { validate: rules.phoneOptional },
    message: { validate: type === 'general' ? rules.minLength(10, 'Your message') : undefined },
  }
  const form = useForm({ id: fid, fields, onValid: (v) => submitForm(`${type}_enquiry`, v) })
  const cfg = FORMS[type]

  if (form.status === 'done') return <Outcome result={form.result} name={form.values.fullName} onReset={form.reset} successText={cfg.success} />

  return (
    <form noValidate onSubmit={form.handleSubmit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" autoComplete="name" {...form.bind('fullName')} />
        <Field label="Work email" type="email" inputMode="email" autoComplete="email" {...form.bind('email')} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Company" optional={type === 'general'} autoComplete="organization" {...form.bind('company')} />
        {type === 'guest' ? (
          <Field label="Role" hint="For example: CISO, Head of Platform Engineering" autoComplete="organization-title" {...form.bind('role')} />
        ) : (
          <Field label="Phone" type="tel" optional inputMode="tel" autoComplete="tel" {...form.bind('phone')} />
        )}
      </div>
      {type === 'partnership' && <Field as="select" label="What are you interested in?" options={INTERESTS} {...form.bind('interest')} />}
      {type === 'sponsorship' && <Field as="select" label="Which event?" options={[...events, 'Not sure yet — show me the calendar']} {...form.bind('event')} />}
      <Field
        as="textarea"
        label={type === 'guest' ? 'What would you like to talk about?' : 'How can we help?'}
        optional={type !== 'general'}
        hint={type === 'partnership' ? 'Your audience, goals and timing help us suggest the right format.' : undefined}
        {...form.bind('message')}
      />
      {form.status === 'failed' && <Failure />}
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          We’ll only use these details to reply. <Link to="/privacy" className="underline">Privacy Policy</Link>
        </p>
        <SubmitButton status={form.status}>{cfg.submit}</SubmitButton>
      </div>
    </form>
  )
}
