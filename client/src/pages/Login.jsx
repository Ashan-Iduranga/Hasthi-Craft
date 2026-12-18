import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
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
      await login({ email: values.email.trim(), password: values.password })
    } catch (error) {
      setServerError(error.message)
      setBusy(false)
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle={from === '/checkout' ? 'Log in to finish your order.' : 'Log in to see your orders and saved cart.'}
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
        <FormField label="Password" type="password" autoComplete="current-password" required {...field('password')} />
        <SubmitButton busy={busy} busyLabel="Logging in">
          Log in
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
