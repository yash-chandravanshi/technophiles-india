import { useCallback, useRef, useState } from 'react'
import { track } from './analytics'

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT

/**
 * Sends a form as JSON to VITE_FORM_ENDPOINT (CRM webhook, HubSpot, Zoho, Formspree, serverless function…).
 * With no endpoint configured, nothing is sent and the caller shows a "not connected" notice.
 */
export async function submitForm(formType, data) {
  track('form_submit', { form_type: formType, event_name: data.event || undefined })
  if (!ENDPOINT) return { sent: false }
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ formType, ...data, page: window.location.href, submittedAt: new Date().toISOString() }),
  })
  if (!res.ok) throw new Error(`Form endpoint responded ${res.status}`)
  return { sent: true }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s-]{7,20}$/

export const rules = {
  required: (label) => (v) => (v && String(v).trim() ? '' : `Enter your ${label.toLowerCase()}.`),
  choose: (label) => (v) => (v ? '' : `Choose ${label.toLowerCase()}.`),
  email: (v) => {
    if (!v || !v.trim()) return 'Enter your work email.'
    return EMAIL.test(v.trim()) ? '' : 'Enter an email like name@company.com.'
  },
  phoneOptional: (v) => (!v || PHONE.test(v.trim()) ? '' : 'Enter a phone number like +91 98765 43210, or leave it blank.'),
  minLength: (n, label) => (v) => (v && v.trim().length >= n ? '' : `Add a little more detail to ${label.toLowerCase()} (at least ${n} characters).`),
}

/**
 * Blur-first validation (see vectorlab forms rules):
 * - no errors while typing in a pristine field
 * - validate on first blur
 * - an error clears on focus / first keystroke
 * - submit is never disabled: clicking it reveals every error and focuses the first one
 */
export function useForm({ id, fields, onValid }) {
  const initial = Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.initial ?? '']))
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | done | failed
  const [result, setResult] = useState(null)
  const touched = useRef({})
  const focusFromSubmit = useRef(null)

  const check = useCallback((name, value) => (fields[name].validate ? fields[name].validate(value) : ''), [fields])

  const bind = (name) => ({
    id: `${id}-${name}`,
    name,
    value: values[name],
    onChange: (e) => {
      const v = e.target.value
      setValues((s) => ({ ...s, [name]: v }))
      if (errors[name]) setErrors((s) => ({ ...s, [name]: '' }))
    },
    onFocus: () => {
      // Submit moves focus to the first invalid field: keep its message visible then.
      if (focusFromSubmit.current === name) {
        focusFromSubmit.current = null
        return
      }
      if (errors[name]) setErrors((s) => ({ ...s, [name]: '' }))
    },
    onBlur: (e) => {
      touched.current[name] = true
      const msg = check(name, e.target.value)
      setErrors((s) => ({ ...s, [name]: msg }))
    },
    error: errors[name],
  })

  const setValue = (name, v) => setValues((s) => ({ ...s, [name]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = {}
    for (const name of Object.keys(fields)) next[name] = check(name, values[name])
    setErrors(next)
    const first = Object.keys(fields).find((n) => next[n])
    if (first) {
      const el = document.getElementById(`${id}-${first}`)
      focusFromSubmit.current = first
      el?.focus({ preventScroll: true })
      setTimeout(() => (focusFromSubmit.current = null), 0)
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    setStatus('submitting')
    try {
      const r = await onValid(values)
      setResult(r)
      setStatus('done')
    } catch {
      setStatus('failed')
    }
  }

  const reset = () => {
    setValues(initial)
    setErrors({})
    setStatus('idle')
    setResult(null)
  }

  return { values, bind, setValue, handleSubmit, status, result, reset }
}
