import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { notify, firstName } from '../utils/notify.js'
import useForm from '../hooks/useForm.js'
import { rules } from '../utils/validation.js'
import AuthCard, { FormAlert, SubmitButton } from '../components/AuthCard.jsx'
import FormField from '../components/FormField.jsx'

export default function Login() {
  const { user, login } = useAuth()
  const location = useLocation()
  // Where to go after logging in (set by RequireAuth, e.g. /checkout)
  const from = location.state?.from || '/'

  const { values, field, checkAll } = useForm(
    { email: '', password: '' },
    { email: rules.email, password: rules.password },
  )
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')

  // Already logged in (or just logged in): leave this page
  if (user) return <Navigate to={from} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    if (!checkAll(e.currentTarget)) return
    setBusy(true)
    setServerError('')
    try {
      const signedIn = await login({ email: values.email.trim(), password: values.password })
      notify.success(`Welcome back, ${firstName(signedIn.name)}`, { id: 'auth' })
    } catch (error) {
      setServerError(error.message)
      setBusy(false)
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle={from === '/checkout' ? 'Log in to finish your order.' : 'Log in to see your orders, cart and wishlist.'}
      footer={
        <>
          New to Hasthi Crafts?{' '}
          <Link to="/register" state={{ from }} className="font-medium text-clay underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <FormAlert message={serverError} />
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormField label="Email" type="email" autoComplete="email" required {...field('email')} />
        <div>
          <FormField label="Password" type="password" autoComplete="current-password" required {...field('password')} />
          <p className="mt-2 text-right text-sm">
            <Link
              to="/forgot-password"
              state={{ from, email: values.email.trim() }}
              className="font-medium text-clay underline-offset-4 hover:underline"
            >
              Forgot your password?
            </Link>
          </p>
        </div>
        <SubmitButton busy={busy} busyLabel="Logging in">
          Log in
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
