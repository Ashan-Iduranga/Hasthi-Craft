import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { addAddress, getAddresses, placeOrder } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import useFetch from '../hooks/useFetch.js'
import useForm from '../hooks/useForm.js'
import { formatLKR } from '../utils/format.js'
import { shippingFor } from '../utils/shipping.js'
import { addressFields, addressRules } from '../utils/address.js'
import { FormAlert, SubmitButton } from '../components/AuthCard.jsx'
import AddressFields, { AddressLines } from '../components/AddressFields.jsx'
import ProductImage from '../components/ProductImage.jsx'

const MAX_ADDRESSES = 5

export default function Checkout() {
  const { user } = useAuth()
  const { items, subtotal, clearCart } = useCart()
  const navigate = useNavigate()

  const { values, field, checkAll } = useForm(
    { fullName: user.name, line1: '', city: '', postalCode: '', phone: '' },
    addressRules,
  )
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')

  // Saved addresses (the default comes first). If loading fails, the form still works.
  const saved = useFetch((signal) => getAddresses({ signal }), 'checkout-addresses')
  const addresses = saved.data?.addresses ?? []
  const [picked, setPicked] = useState(null) // address id or 'new'; null = the default
  const choice = picked ?? (addresses[0]?._id || 'new')
  const chosenAddress = addresses.find((a) => a._id === choice)
  const [saveNew, setSaveNew] = useState(true)

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Checkout</h1>
        <p className="mt-3 text-ink-soft">Your cart is empty, so there’s nothing to check out yet.</p>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-clay px-5 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
        >
          Back to the shop
        </Link>
      </section>
    )
  }

  const shipping = shippingFor(subtotal)

  async function handleSubmit(e) {
    e.preventDefault()
    // A saved address was checked when it was saved; only a new one needs checking here
    if (!chosenAddress && !checkAll(e.currentTarget)) return
    setBusy(true)
    setServerError('')
    try {
      const address = chosenAddress ? addressFields(chosenAddress) : values
      const order = await placeOrder(items, address)
      // Saving the new address is a bonus: a failure here must not spoil the order
      if (!chosenAddress && saveNew && addresses.length < MAX_ADDRESSES) {
        await addAddress(values).catch(() => {})
      }
      navigate(`/orders/${order._id}`, { replace: true, state: { justPlaced: true } })
      clearCart()
    } catch (error) {
      setServerError(error.message)
      setBusy(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Checkout</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:items-start">
        <form noValidate onSubmit={handleSubmit} id="checkout-form">
          <FormAlert message={serverError} />
          {serverError && (
            <p className="-mt-3 mb-5 text-sm">
              <Link to="/cart" className="font-medium text-clay underline underline-offset-4">
                Review your cart
              </Link>
            </p>
          )}

          <fieldset>
            <legend className="font-display text-xl font-semibold">Delivery address</legend>

            {saved.status === 'loading' && <p className="mt-4 text-sm text-ink-soft">Loading your saved addresses…</p>}

            {/* Saved addresses as choices; the last choice opens the form */}
            {addresses.length > 0 && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[...addresses, { _id: 'new' }].map((address) => {
                  const selected = choice === address._id
                  return (
                    <label
                      key={address._id}
                      className={`flex cursor-pointer gap-3 rounded-xl border-2 bg-white p-4 transition-colors ${
                        selected ? 'border-clay' : 'border-line hover:border-ink-soft/40'
                      } has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-clay/35`}
                    >
                      <input
                        type="radio"
                        name="address-choice"
                        value={address._id}
                        checked={selected}
                        onChange={() => setPicked(address._id)}
                        className="mt-1 size-4 shrink-0 accent-clay"
                      />
                      {address._id === 'new' ? (
                        <span>
                          <span className="block font-medium">A different address</span>
                          <span className="block text-sm text-ink-soft">Type a new delivery address.</span>
                        </span>
                      ) : (
                        <span className="min-w-0 text-sm">
                          <span className="mb-1 block text-base font-medium">{address.label || 'Saved address'}</span>
                          <span className="block text-ink-soft">
                            <AddressLines address={address} />
                          </span>
                        </span>
                      )}
                    </label>
                  )
                })}
              </div>
            )}

            {choice === 'new' && saved.status !== 'loading' && (
              <div className="mt-5">
                <AddressFields field={field} />
                {addresses.length < MAX_ADDRESSES && (
                  <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={saveNew}
                      onChange={(e) => setSaveNew(e.target.checked)}
                      className="size-4 accent-clay"
                    />
                    Save this address to my account for next time
                  </label>
                )}
              </div>
            )}
          </fieldset>

          <fieldset className="mt-10">
            <legend className="font-display text-xl font-semibold">Payment</legend>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border-2 border-clay bg-white p-4">
              <input type="radio" name="payment" value="cash_on_delivery" defaultChecked className="mt-1 size-4 accent-clay" />
              <span>
                <span className="block font-medium">Cash on delivery</span>
                <span className="block text-sm text-ink-soft">Pay the courier in cash when your order arrives.</span>
              </span>
            </label>
          </fieldset>
        </form>

        {/* Summary */}
        <aside aria-labelledby="checkout-summary" className="rounded-2xl bg-sand/60 p-6 lg:sticky lg:top-24">
          <h2 id="checkout-summary" className="font-display text-xl font-semibold">
            Your order
          </h2>
          <ul className="mt-5 space-y-4">
            {items.map((item) => (
              <li key={item._id} className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <ProductImage src={item.image} alt="" className="size-14 rounded-lg bg-sand" />
                  <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-xs font-semibold text-cream tabular-nums">
                    {item.quantity}
                  </span>
                </div>
                <p className="min-w-0 flex-1 text-sm leading-snug">
                  {item.name}
                  <span className="sr-only">, quantity {item.quantity}</span>
                </p>
                <p className="text-sm font-medium tabular-nums">{formatLKR(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="tabular-nums">{formatLKR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="tabular-nums">{shipping === 0 ? 'Free' : formatLKR(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Total to pay on delivery</dt>
              <dd className="tabular-nums">{formatLKR(subtotal + shipping)}</dd>
            </div>
          </dl>

          {/* form="checkout-form" lets this button submit the form even though it sits outside it */}
          <div className="mt-6">
            <SubmitButton form="checkout-form" busy={busy} busyLabel="Placing order">
              Place order
            </SubmitButton>
          </div>
          <Link
            to="/cart"
            className="mt-4 block text-center text-sm font-medium text-clay underline underline-offset-4"
          >
            Edit cart
          </Link>
        </aside>
      </div>
    </section>
  )
}
