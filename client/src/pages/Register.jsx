import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { notify, firstName } from '../utils/notify.js'
import useForm from '../hooks/useForm.js'
import { rules } from '../utils/validation.js'
import AuthCard, { FormAlert, SubmitButton } from '../components/AuthCard.jsx'
import FormField from '../components/FormField.jsx'

const fieldRules = {
  name: rules.name,
  email: rules.email,
  password: rules.newPassword,
  confirm: (v, values) => (!v ? 'Type your password again' : v === values.password ? '' : 'Passwords don’t match'),
}

export default function Register() {
  const { user, register } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const { values, field, checkAll } = useForm({ name: '', email: '', password: '', confirm: '' }, fieldRules)
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')

  if (user) return <Navigate to={from} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    if (!checkAll(e.currentTarget)) return
    setBusy(true)
    setServerError('')
    try {
      const created = await register({ name: values.name.trim(), email: values.email.trim(), password: values.password })
      notify.success(`Welcome to Hasthi Crafts, ${firstName(created.name)}`, { id: 'auth' })
    } catch (error) {
      setServerError(error.message)
      setBusy(false)
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Track your orders and keep your cart on any device."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={{ from }} className="font-medium text-clay underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <FormAlert message={serverError} />
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormField label="Full name" autoComplete="name" required maxLength={60} {...field('name')} />
        <FormField label="Email" type="email" autoComplete="email" required {...field('email')} />
        <FormField
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          hint="At least 6 characters."
          {...field('password')}
        />
        <FormField label="Confirm password" type="password" autoComplete="new-password" required {...field('confirm')} />
        <SubmitButton busy={busy} busyLabel="Creating account">
          Create account
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
