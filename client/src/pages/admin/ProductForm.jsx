import { useId, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { createProduct, getAdminProduct, updateProduct } from '../../api/client.js'
import useFetch from '../../hooks/useFetch.js'
import useForm from '../../hooks/useForm.js'
import { CATEGORIES } from '../../data/categories.js'
import FormField, { inputClass } from '../../components/FormField.jsx'
import { FormAlert, SubmitButton } from '../../components/AuthCard.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import ErrorMessage from '../../components/ErrorMessage.jsx'
import Spinner from '../../components/Spinner.jsx'

const EMPTY = { name: '', category: '', price: '', stock: '', origin: '', image: '', description: '' }

const whole = (label, min, max) => (v) => {
  const n = Number(v)
  if (v.trim() === '') return `Enter the ${label}`
  return Number.isInteger(n) && n >= min && n <= max ? '' : `${label[0].toUpperCase() + label.slice(1)} must be a whole number from ${min} to ${max.toLocaleString('en-LK')}`
}

// Same limits as server/controllers/adminProductController.js
const RULES = {
  name: (v) => (v.trim().length >= 2 && v.trim().length <= 80 ? '' : 'Use 2 to 80 characters'),
  category: (v) => (v ? '' : 'Choose a category'),
  price: whole('price', 1, 10_000_000),
  stock: whole('stock', 0, 9999),
  origin: (v) => (v.trim().length <= 60 ? '' : 'Use at most 60 characters'),
  image: (v) =>
    !v.trim() || /^(\/images\/[\w\-./]+|https:\/\/\S+)$/.test(v.trim())
      ? ''
      : 'Use a path like /images/products/name.jpg or an https:// address',
  description: (v) =>
    v.trim().length >= 10 && v.trim().length <= 1000 ? '' : 'Use 10 to 1,000 characters',
}

// "Brass Peacock Lamp" -> "brass-peacock-lamp" (only for the image hint; the server makes the real slug)
const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// Select and textarea get the same label/error wiring as FormField
function Field({ label, error, hint, required, children }) {
  const id = useId()
  const describedBy = [hint && !error && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
        {required && <span aria-hidden="true" className="text-clay"> *</span>}
      </label>
      <div className="mt-1.5">{children({ id, describedBy, invalid: error ? true : undefined, required })}</div>
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-soft">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">{error}</p>}
    </div>
  )
}

function Checkbox({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-clay"
      />
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-sm text-ink-soft">{hint}</span>
      </span>
    </label>
  )
}

function Editor({ product }) {
  const navigate = useNavigate()
  const isNew = !product
  const initial = isNew
    ? EMPTY
    : Object.fromEntries(Object.keys(EMPTY).map((key) => [key, String(product[key] ?? '')]))
  // The placeholder is the server's "no photo" value; show it as an empty box
  if (initial.image === '/images/placeholder.svg') initial.image = ''

  const { values, field, checkAll } = useForm(initial, RULES)
  // field() without its error, for the plain <select> and <textarea>
  const controlProps = (name) => {
    const props = field(name)
    delete props.error
    return props
  }
  const [featured, setFeatured] = useState(product?.featured ?? false)
  const [isActive, setIsActive] = useState(product?.isActive !== false)
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    if (!checkAll(e.currentTarget)) return

    const details = {
      ...Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])),
      price: Number(values.price),
      stock: Number(values.stock),
      featured,
      isActive,
    }
    setBusy(true)
    try {
      const saved = isNew ? await createProduct(details) : await updateProduct(product._id, details)
      navigate('/admin/products', {
        state: { notice: `${saved.name} was ${isNew ? 'added' : 'saved'}.` },
      })
    } catch (err) {
      setServerError(err.message)
      setBusy(false)
    }
  }

  const suggestedImage = `/images/products/${slugify(values.name) || 'product-name'}.jpg`

  return (
    <div className="max-w-3xl">
      <Link to="/admin/products" className="text-sm font-medium text-clay underline-offset-4 hover:underline">
        ← Back to products
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold">{isNew ? 'Add a product' : `Edit ${product.name}`}</h1>
      {!isNew && (
        <p className="mt-1 text-sm text-ink-soft">
          Shop link:{' '}
          <Link to={`/products/${product.slug}`} className="underline underline-offset-4 hover:text-ink">
            /products/{product.slug}
          </Link>{' '}
          (stays the same if you rename it)
        </p>
      )}

      <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-8">
        <FormAlert message={serverError} />

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 font-semibold">Basics</legend>
          <FormField label="Name" required maxLength={80} className="sm:col-span-2" {...field('name')} />
          <Field label="Category" required error={field('category').error}>
            {({ id, describedBy, invalid, required }) => (
              <select
                id={id}
                required={required}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                {...controlProps('category')}
                className={`${inputClass} cursor-pointer ${invalid ? 'border-red-700' : 'border-line'}`}
              >
                <option value="">Choose…</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            )}
          </Field>
          <FormField label="Made in" hint="Town or region, e.g. Ambalangoda" maxLength={60} {...field('origin')} />
          <FormField label="Price (LKR)" required inputMode="numeric" {...field('price')} />
          <FormField label="Stock" required inputMode="numeric" hint="How many you have to sell" {...field('stock')} />
        </fieldset>

        <fieldset>
          <legend className="mb-4 font-semibold">Details</legend>
          <Field
            label="Description"
            required
            error={field('description').error}
            hint={`${values.description.trim().length} / 1,000 characters`}
          >
            {({ id, describedBy, invalid, required }) => (
              <textarea
                id={id}
                rows={5}
                maxLength={1000}
                required={required}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                {...controlProps('description')}
                className={`${inputClass} ${invalid ? 'border-red-700' : 'border-line'}`}
              />
            )}
          </Field>
        </fieldset>

        <fieldset className="grid gap-5 sm:grid-cols-[1fr_8rem] sm:items-start">
          <legend className="mb-4 font-semibold">Photo</legend>
          <FormField
            label="Image path"
            placeholder={suggestedImage}
            hint={`Save a square JPG in client/public/images/products/ and enter its path, e.g. ${suggestedImage}. Leave empty for the placeholder.`}
            {...field('image')}
          />
          <div>
            <p className="text-sm font-medium">Preview</p>
            <ProductImage
              key={values.image}
              src={RULES.image(values.image) ? '' : values.image.trim()}
              alt=""
              className="mt-1.5 size-32 rounded-lg border border-line bg-sand"
            />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-4 font-semibold">Visibility</legend>
          <Checkbox
            label="Show in the shop"
            hint="Untick to archive it: customers can’t see or buy it, but past orders keep it."
            checked={isActive}
            onChange={setIsActive}
          />
          <Checkbox
            label="Featured"
            hint="Mark it as a highlighted product."
            checked={featured}
            onChange={setFeatured}
          />
        </fieldset>

        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
          <div className="w-full sm:w-56">
            <SubmitButton busy={busy} busyLabel="Saving…">
              {isNew ? 'Add product' : 'Save changes'}
            </SubmitButton>
          </div>
          <Link to="/admin/products" className="text-sm font-medium text-ink-soft hover:text-ink">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}

// /admin/products/new and /admin/products/:id/edit
export default function ProductForm() {
  const { id } = useParams()
  const { status, data, error, retry } = useFetch((signal) => getAdminProduct(id, { signal }), id ?? null)

  if (!id) return <Editor />
  if (status === 'loading') return <Spinner label="Loading the product" />
  if (status === 'error') {
    return (
      <ErrorMessage
        title={error.status === 404 ? 'Product not found' : 'We couldn’t load this product'}
        message={error.status === 404 ? 'It may have been deleted.' : error.message}
        onRetry={error.status === 404 ? undefined : retry}
      />
    )
  }
  return <Editor key={data._id} product={data} />
}
