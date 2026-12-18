import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { placeOrder } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import useForm from '../hooks/useForm.js'
import { formatLKR } from '../utils/format.js'
import { shippingFor } from '../utils/shipping.js'
import { rules } from '../utils/validation.js'
import { FormAlert, SubmitButton } from '../components/AuthCard.jsx'
import FormField from '../components/FormField.jsx'
import ProductImage from '../components/ProductImage.jsx'

const fieldRules = {
  fullName: rules.required('full name'),
  line1: rules.required('address'),
  city: rules.required('city'),
  postalCode: rules.postalCode,
  phone: rules.phone,
}

export default function Checkout() {
  const { user } = useAuth()
  const { items, subtotal, clearCart } = useCart()
  const navigate = useNavigate()

  const { values, field, checkAll } = useForm(
    { fullName: user.name, line1: '', city: '', postalCode: '', phone: '' },
    fieldRules,
  )
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')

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
    if (!checkAll(e.currentTarget)) return
    setBusy(true)
    setServerError('')
    try {
      const order = await placeOrder(items, values)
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
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <FormField
                label="Full name"
                autoComplete="name"
                required
                className="sm:col-span-2"
                {...field('fullName')}
              />
              <FormField
                label="Address"
                autoComplete="street-address"
                placeholder="No. 12, Temple Road"
                required
                className="sm:col-span-2"
                {...field('line1')}
              />
              <FormField label="City" autoComplete="address-level2" placeholder="Kandy" required {...field('city')} />
              <FormField
                label="Postal code"
                autoComplete="postal-code"
                inputMode="numeric"
                maxLength={5}
                placeholder="20000"
                required
                {...field('postalCode')}
              />
              <FormField
                label="Phone"
                type="tel"
                autoComplete="tel"
                placeholder="077 123 4567"
                hint="The courier calls this number before delivery."
                required
                className="sm:col-span-2"
                {...field('phone')}
              />
            </div>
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
