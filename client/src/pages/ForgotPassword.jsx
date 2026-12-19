import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { requestResetCode, resetPassword } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { notify } from '../utils/notify.js'
import useForm from '../hooks/useForm.js'
import { rules } from '../utils/validation.js'
import AuthCard, { FormAlert, SubmitButton } from '../components/AuthCard.jsx'
import FormField from '../components/FormField.jsx'
import Notice from '../components/Notice.jsx'

const codeRule = (v) => (/^\d{6}$/.test(v) ? '' : 'Enter the 6-digit code from the email')
const tooLong = (v) => new TextEncoder().encode(v).length > 72

// Seconds left until a new code may be asked for, updated every second
function useCountdown() {
  const [until, setUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const left = Math.max(0, Math.ceil((until - now) / 1000))

  useEffect(() => {
    if (left <= 0) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [left])

  return {
    left,
    start: (seconds) => {
      setNow(Date.now())
      setUntil(Date.now() + seconds * 1000)
    },
    stop: () => setUntil(0),
  }
}

// Step 1: ask for a code by email. Step 2: type the code and a new password.
// A right code changes the password and logs the user in.
export default function ForgotPassword() {
  const { user, replaceToken } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [step, setStep] = useState('email') // 'email' | 'code' | 'done'
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')
  const [notice, setNotice] = useState('')
  const countdown = useCountdown()

  const emailForm = useForm({ email: location.state?.email || '' }, { email: rules.email })
  const email = emailForm.values.email.trim()

  const codeForm = useForm(
    { code: '', newPassword: '', confirm: '' },
    {
      code: codeRule,
      newPassword: (v) => rules.newPassword(v) || (tooLong(v) ? 'Use at most 72 characters' : ''),
      confirm: (v, all) => (!v ? 'Type the new password again' : v === all.newPassword ? '' : 'Passwords don’t match'),
    },
  )

  // Already logged in: nothing to reset here (but stay on the "done" screen)
  if (user && step !== 'done') return <Navigate to="/account" replace />

  async function sendCode() {
    setBusy(true)
    setServerError('')
    try {
      const data = await requestResetCode(email)
      setNotice(data.message)
      countdown.start(data.resendAfter ?? 60)
      setStep('code')
    } catch (error) {
      setServerError(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleEmailSubmit(e) {
    e.preventDefault()
    if (emailForm.checkAll(e.currentTarget)) await sendCode()
  }

  async function handleCodeSubmit(e) {
    e.preventDefault()
    if (!codeForm.checkAll(e.currentTarget)) return
    setBusy(true)
    setServerError('')
    try {
      const data = await resetPassword({ email, code: codeForm.values.code, newPassword: codeForm.values.newPassword })
      setStep('done')
      replaceToken(data.token, data.user)
      notify.success('Password changed. You’re logged in.', { id: 'auth' })
    } catch (error) {
      setServerError(error.message)
      // The code is used up (expired or too many tries): allow a new one straight away
      if (error.data?.expired) countdown.stop()
      setBusy(false)
    }
  }

  function changeEmail() {
    setStep('email')
    setServerError('')
    setNotice('')
    codeForm.reset({ code: '', newPassword: '', confirm: '' })
  }

  if (step === 'done') {
    return (
      <AuthCard title="Password changed" subtitle="You’re logged in with your new password.">
        <p className="mb-6 text-sm text-ink-soft">
          For your safety, any other devices that were logged in to your account have been logged out.
        </p>
        <Link
          to={from}
          replace
          className="flex min-h-12 w-full items-center justify-center rounded-full bg-clay px-6 text-base font-medium text-white transition-colors hover:bg-clay-dark"
        >
          {from === '/checkout' ? 'Back to checkout' : 'Continue shopping'}
        </Link>
      </AuthCard>
    )
  }

  const backToLogin = (
    <>
      Remembered it?{' '}
      <Link to="/login" state={{ from }} className="font-medium text-clay underline underline-offset-4">
        Log in
      </Link>
    </>
  )

  if (step === 'email') {
    return (
      <AuthCard
        title="Reset your password"
        subtitle="Enter the email you use for Hasthi Crafts. We’ll email you a 6-digit code."
        footer={backToLogin}
      >
        <FormAlert message={serverError} />
        <form noValidate onSubmit={handleEmailSubmit} className="space-y-5">
          <FormField label="Email" type="email" autoComplete="email" required {...emailForm.field('email')} />
          <SubmitButton busy={busy} busyLabel="Sending code">
            Send code
          </SubmitButton>
        </form>
      </AuthCard>
    )
  }

  const codeField = codeForm.field('code')
  return (
    <AuthCard title="Check your email" subtitle={<>Enter the code we sent to <strong className="font-medium text-ink">{email}</strong>, and choose a new password.</>} footer={backToLogin}>
      <Notice message={notice} />
      <FormAlert message={serverError} />
      <form noValidate onSubmit={handleCodeSubmit} className="space-y-5">
        <FormField
          label="6-digit code"
          required
          // The "Send code" button the user just pressed is gone, so put focus here
          autoFocus
          autoComplete="one-time-code"
          inputMode="numeric"
          maxLength={6}
          hint="Can’t see the email? Check your spam folder."
          {...codeField}
          // Keep digits only, so a pasted "123 456" still fits
          onChange={(e) => codeField.onChange({ target: { value: e.target.value.replace(/\D/g, '').slice(0, 6) } })}
          style={{ letterSpacing: '0.5em', fontVariantNumeric: 'tabular-nums' }}
        />
        <FormField
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 6 characters."
          required
          {...codeForm.field('newPassword')}
        />
        <FormField label="New password again" type="password" autoComplete="new-password" required {...codeForm.field('confirm')} />
        <SubmitButton busy={busy} busyLabel="Changing password">
          Change password
        </SubmitButton>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-5 text-sm">
        <button
          type="button"
          onClick={sendCode}
          disabled={busy || countdown.left > 0}
          className="min-h-10 cursor-pointer font-medium text-clay underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-ink-soft disabled:no-underline"
        >
          {countdown.left > 0 ? `Send a new code in ${countdown.left} s` : 'Send a new code'}
        </button>
        <button
          type="button"
          onClick={changeEmail}
          className="min-h-10 cursor-pointer font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
        >
          Use a different email
        </button>
      </div>
    </AuthCard>
  )
}
