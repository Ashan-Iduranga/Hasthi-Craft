import { useEffect, useId, useRef, useState } from 'react'
import { addAddress, changePassword, deleteAddress, getAddresses, updateAddress, updateProfile } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { notify } from '../utils/notify.js'
import useFetch from '../hooks/useFetch.js'
import useForm from '../hooks/useForm.js'
import { rules } from '../utils/validation.js'
import { addressFields, addressRules, emptyAddress } from '../utils/address.js'
import { FormAlert } from '../components/AuthCard.jsx'
import FormField from '../components/FormField.jsx'
import AddressFields, { AddressLines } from '../components/AddressFields.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Notice from '../components/Notice.jsx'
import Spinner from '../components/Spinner.jsx'

const MAX_ADDRESSES = 5

const primaryButton =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-clay px-5 text-sm font-medium text-white transition-colors hover:bg-clay-dark disabled:cursor-wait disabled:opacity-70'
const secondaryButton =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-line px-4 text-sm font-medium transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-50'
const textButton = 'min-h-10 cursor-pointer rounded-md px-2 text-sm font-medium transition-colors'

// One bordered block per topic: heading and a line of help on top, the form below
function Section({ title, description, children }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-2xl border border-line bg-paper p-5 sm:p-7">
      <h2 id={id} className="font-display text-xl font-semibold">
        {title}
      </h2>
      {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

// Small hook for a form's save state: busy flag, server error and success message
function useSaveState() {
  const [state, setState] = useState({ busy: false, error: '', notice: '' })
  async function run(task) {
    setState({ busy: true, error: '', notice: '' })
    try {
      const notice = await task()
      setState({ busy: false, error: '', notice: notice || '' })
      if (notice) notify.success(notice)
      return true
    } catch (err) {
      setState({ busy: false, error: err.message, notice: '' })
      return false
    }
  }
  return { ...state, run, clearNotice: () => setState((s) => ({ ...s, notice: '' })) }
}

// ---------- Name and email ----------
function DetailsForm() {
  const { user, updateUser } = useAuth()
  const save = useSaveState()
  const emailChanged = (values) => values.email.trim().toLowerCase() !== user.email
  const { values, field, checkAll, reset } = useForm(
    { name: user.name, email: user.email, currentPassword: '' },
    {
      name: rules.name,
      email: rules.email,
      currentPassword: (v, all) => (emailChanged(all) && !v ? 'Enter your current password to change your email' : ''),
    },
  )
  const needsPassword = emailChanged(values)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!checkAll(e.currentTarget)) return
    const ok = await save.run(async () => {
      const body = { name: values.name.trim(), email: values.email.trim() }
      if (needsPassword) body.currentPassword = values.currentPassword
      const data = await updateProfile(body)
      updateUser(data.user)
      return data.message === 'Nothing changed' ? 'Nothing to save: your details are the same.' : 'Your details are saved.'
    })
    if (ok) reset({ name: values.name.trim(), email: values.email.trim().toLowerCase(), currentPassword: '' })
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <FormAlert message={save.error} />
      <FormField label="Full name" autoComplete="name" maxLength={60} required {...field('name')} />
      <FormField label="Email" type="email" autoComplete="email" required hint="You log in with this email." {...field('email')} />
      {needsPassword && (
        <FormField
          label="Current password"
          type="password"
          autoComplete="current-password"
          required
          hint="Needed to change your email, so only you can do it."
          {...field('currentPassword')}
        />
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={save.busy} className={primaryButton}>
          {save.busy ? 'Saving…' : 'Save details'}
        </button>
      </div>
      <Notice message={save.notice} />
    </form>
  )
}

// ---------- Password ----------
function PasswordForm() {
  const { replaceToken } = useAuth()
  const save = useSaveState()
  const blank = { currentPassword: '', newPassword: '', confirm: '' }
  const { values, field, checkAll, reset } = useForm(blank, {
    currentPassword: rules.password,
    newPassword: (v, all) => {
      const base = rules.newPassword(v)
      if (base) return base
      if (new TextEncoder().encode(v).length > 72) return 'Use at most 72 characters'
      return v === all.currentPassword ? 'Choose a password that is different from the current one' : ''
    },
    confirm: (v, all) => (!v ? 'Type the new password again' : v === all.newPassword ? '' : 'Passwords don’t match'),
  })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!checkAll(e.currentTarget)) return
    const ok = await save.run(async () => {
      const data = await changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword })
      replaceToken(data.token, data.user)
      return 'Your password is changed. Any other devices you were logged in on have been logged out.'
    })
    if (ok) reset(blank)
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <FormAlert message={save.error} />
      <FormField label="Current password" type="password" autoComplete="current-password" required {...field('currentPassword')} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 6 characters."
          required
          {...field('newPassword')}
        />
        <FormField label="New password again" type="password" autoComplete="new-password" required {...field('confirm')} />
      </div>
      <button type="submit" disabled={save.busy} className={primaryButton}>
        {save.busy ? 'Changing…' : 'Change password'}
      </button>
      <Notice message={save.notice} />
    </form>
  )
}

// ---------- Add / edit one address ----------
function AddressForm({ address, isOnly, onSave, onCancel }) {
  const headingRef = useRef(null)
  const save = useSaveState()
  const [makeDefault, setMakeDefault] = useState(address?.isDefault ?? false)
  const { values, field, checkAll } = useForm(address ? addressFields(address) : emptyAddress, addressRules)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!checkAll(e.currentTarget)) return
    await save.run(() => onSave({ ...values, isDefault: makeDefault }))
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="rounded-xl border border-line bg-cream/60 p-5">
      <h3 ref={headingRef} tabIndex={-1} className="mb-5 font-semibold outline-none">
        {address ? 'Edit address' : 'New address'}
      </h3>
      <FormAlert message={save.error} />
      <AddressFields field={field} withLabel />
      {!isOnly && !address?.isDefault && (
        <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={makeDefault}
            onChange={(e) => setMakeDefault(e.target.checked)}
            className="size-4 accent-clay"
          />
          Use this address first at checkout
        </label>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={save.busy} className={primaryButton}>
          {save.busy ? 'Saving…' : 'Save address'}
        </button>
        <button type="button" onClick={onCancel} className={`${textButton} text-ink-soft hover:text-ink`}>
          Cancel
        </button>
      </div>
    </form>
  )
}

// ---------- Saved addresses ----------
function AddressBook() {
  const { status, data, error, retry } = useFetch((signal) => getAddresses({ signal }), 'addresses')
  const [changed, setChanged] = useState(null) // the list after changes made on this page
  const [editing, setEditing] = useState(null) // null | 'new' | address id
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState({ message: '', tone: 'success' })
  const addButtonRef = useRef(null)
  // After a delete, focus moves to "Add an address" once the dialog has closed
  // (the dialog would otherwise hand focus back to the deleted card's button)
  const focusAddButton = useRef(false)

  useEffect(() => {
    if (toDelete === null && focusAddButton.current) {
      focusAddButton.current = false
      addButtonRef.current?.focus()
    }
  }, [toDelete])

  const addresses = changed ?? data?.addresses ?? []

  function done(list, message) {
    setChanged(list)
    setEditing(null)
    setNotice({ message, tone: 'success' })
    notify.success(message)
  }

  async function saveAddress(values) {
    if (editing === 'new') {
      const result = await addAddress(values)
      done(result.addresses, 'Address saved.')
    } else {
      const result = await updateAddress(editing, values)
      done(result.addresses, 'Address updated.')
    }
  }

  async function makeDefault(address) {
    try {
      const result = await updateAddress(address._id, { isDefault: true })
      done(result.addresses, `${address.label || address.line1} is now used first at checkout.`)
    } catch (err) {
      setNotice({ message: err.message, tone: 'error' })
    }
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      const result = await deleteAddress(toDelete._id)
      done(result.addresses, 'Address deleted.')
      focusAddButton.current = true
    } catch (err) {
      setNotice({ message: err.message, tone: 'error' })
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  if (status === 'loading' && !changed) return <Spinner label="Loading your addresses" />
  if (status === 'error' && !changed) {
    return (
      <p className="text-sm text-ink-soft">
        We couldn’t load your addresses ({error.message}).{' '}
        <button type="button" onClick={retry} className="cursor-pointer font-medium text-clay underline underline-offset-4">
          Try again
        </button>
      </p>
    )
  }

  const full = addresses.length >= MAX_ADDRESSES

  return (
    <div>
      <Notice message={notice.message} tone={notice.tone} />

      {addresses.length === 0 && editing !== 'new' && (
        <p className="mb-5 text-sm text-ink-soft">
          No saved addresses yet. Save one here, or tick “Save this address” at checkout.
        </p>
      )}

      {addresses.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) =>
            editing === address._id ? (
              <li key={address._id} className="sm:col-span-2">
                <AddressForm
                  address={address}
                  isOnly={addresses.length === 1}
                  onSave={saveAddress}
                  onCancel={() => setEditing(null)}
                />
              </li>
            ) : (
              <li key={address._id} className="flex flex-col rounded-xl border border-line p-4">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {address.label || 'Address'}
                  {address.isDefault && (
                    <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-xs font-medium text-leaf">Used first</span>
                  )}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  <AddressLines address={address} />
                </p>
                <div className="mt-auto -ml-2 flex flex-wrap gap-1 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(address._id)
                      setNotice({ message: '' })
                    }}
                    className={`${textButton} text-clay hover:bg-sand`}
                  >
                    Edit<span className="sr-only"> {address.label || address.line1}</span>
                  </button>
                  {!address.isDefault && (
                    <button type="button" onClick={() => makeDefault(address)} className={`${textButton} text-clay hover:bg-sand`}>
                      Use first<span className="sr-only"> ({address.label || address.line1})</span>
                    </button>
                  )}
                  <button type="button" onClick={() => setToDelete(address)} className={`${textButton} text-red-700 hover:bg-red-50`}>
                    Delete<span className="sr-only"> {address.label || address.line1}</span>
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}

      <div className="mt-5">
        {editing === 'new' ? (
          <AddressForm isOnly={addresses.length === 0} onSave={saveAddress} onCancel={() => setEditing(null)} />
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button
              ref={addButtonRef}
              type="button"
              disabled={full}
              onClick={() => {
                setEditing('new')
                setNotice({ message: '' })
              }}
              className={secondaryButton}
            >
              + Add an address
            </button>
            {full && <p className="text-sm text-ink-soft">You can save up to {MAX_ADDRESSES}. Delete one to add another.</p>}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title={`Delete ${toDelete?.label || 'this address'}?`}
        confirmLabel="Delete address"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        {toDelete && `${toDelete.line1}, ${toDelete.city}. `}Past orders keep their address; this only removes it from your saved list.
      </ConfirmDialog>
    </div>
  )
}

export default function Account() {
  const { user } = useAuth()
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-title font-medium">Your account</h1>
      <p className="mt-1 text-ink-soft">Logged in as {user.email}</p>

      <div className="mt-8 space-y-6">
        <Section title="Your details" description="Your name is shown on your orders and reviews (as first name and initial).">
          <DetailsForm />
        </Section>
        <Section title="Password" description="Changing it logs you out on your other devices.">
          <PasswordForm />
        </Section>
        <Section title="Delivery addresses" description={`Save up to ${MAX_ADDRESSES} addresses and pick one at checkout.`}>
          <AddressBook />
        </Section>
      </div>
    </div>
  )
}
