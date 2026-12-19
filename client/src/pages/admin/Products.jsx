import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { deleteProduct, getAdminProducts, updateProduct } from '../../api/client.js'
import useFetch from '../../hooks/useFetch.js'
import { formatLKR } from '../../utils/format.js'
import { categoryLabel } from '../../data/categories.js'
import ErrorMessage from '../../components/ErrorMessage.jsx'
import Spinner from '../../components/Spinner.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import Notice from '../../components/Notice.jsx'
import { inputClass } from '../../components/FormField.jsx'
import { PlusIcon } from '../../components/Icons.jsx'
import { LOW_STOCK } from '../../data/stock.js'

const FILTERS = [
  { id: '', label: 'All' },
  { id: 'active', label: 'In the shop' },
  { id: 'archived', label: 'Archived' },
  { id: 'low', label: 'Low stock' },
  { id: 'soldout', label: 'Sold out' },
]

// Empty-list messages for the stock filters
const EMPTY = {
  low: { title: 'Nothing is running low', note: `Every product in the shop has more than ${LOW_STOCK} left, or is sold out.` },
  soldout: { title: 'Nothing is sold out', note: 'Every product in the shop has at least one left.' },
}

function StockLabel({ stock }) {
  if (stock === 0) return <span className="font-medium whitespace-nowrap text-red-700">Sold out</span>
  return (
    <span className={stock <= LOW_STOCK ? 'font-medium text-brass' : ''}>
      {stock}
      {stock <= LOW_STOCK && <span className="text-ink-soft"> · low</span>}
    </span>
  )
}

export default function Products() {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') ?? ''
  const q = searchParams.get('q') ?? ''

  // The search box updates the URL 300 ms after typing stops
  const [search, setSearch] = useState(q)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.trim() === q) return
      setSearchParams(
        (params) => {
          if (search.trim()) params.set('q', search.trim())
          else params.delete('q')
          return params
        },
        { replace: true },
      )
    }, 300)
    return () => clearTimeout(timer)
  }, [search, q, setSearchParams])

  const { status: loadStatus, data: products, error, retry } = useFetch(
    (signal) => getAdminProducts({ status, q }, { signal }),
    `${status}|${q}`,
  )

  // Message passed from the add/edit form, or set after an action on this page
  const [notice, setNotice] = useState(() => ({ message: location.state?.notice ?? '', tone: 'success' }))
  // Forget the form's message in browser history, so a reload doesn't show it again
  const navigate = useNavigate()
  useEffect(() => {
    if (location.state?.notice) navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
  }, [location, navigate])
  const [busyId, setBusyId] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  function setFilter(id) {
    setSearchParams((params) => {
      if (id) params.set('status', id)
      else params.delete('status')
      return params
    })
  }

  async function toggleArchived(product) {
    const archive = product.isActive !== false
    setBusyId(product._id)
    try {
      await updateProduct(product._id, { isActive: !archive })
      setNotice({
        message: archive
          ? `${product.name} is archived. It’s hidden from the shop but kept for past orders.`
          : `${product.name} is back in the shop.`,
        tone: 'success',
      })
      retry()
    } catch (err) {
      setNotice({ message: err.message, tone: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    setBusyId(toDelete._id)
    try {
      await deleteProduct(toDelete._id)
      setNotice({ message: `${toDelete.name} was deleted.`, tone: 'success' })
      retry()
    } catch (err) {
      setNotice({ message: err.message, tone: 'error' })
    } finally {
      setBusyId(null)
      setToDelete(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">Products</h1>
        <Link
          to="/admin/products/new"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-clay px-5 text-sm font-medium text-white transition-colors hover:bg-clay-dark"
        >
          <PlusIcon />
          Add product
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={status === filter.id}
              onClick={() => setFilter(filter.id)}
              className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors ${
                status === filter.id ? 'border-ink bg-ink text-cream' : 'border-line bg-white text-ink-soft hover:text-ink'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <label className="ml-auto w-full sm:w-72">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or town"
            className={`${inputClass} border-line`}
          />
        </label>
      </div>

      <div className="mt-6">
        <Notice message={notice.message} tone={notice.tone} />

        {loadStatus === 'loading' && <Spinner label="Loading products" />}
        {loadStatus === 'error' && (
          <ErrorMessage title="We couldn’t load the products" message={error.message} onRetry={retry} />
        )}
        {loadStatus === 'success' && products.length === 0 && (
          <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center">
            <p className="font-medium">{q ? `No products match “${q}”` : EMPTY[status]?.title ?? 'No products here'}</p>
            <p className="mt-1 text-sm text-ink-soft">
              {q ? 'Try another word, or clear the search.' : EMPTY[status]?.note ?? 'Add a product to get started.'}
            </p>
          </div>
        )}
        {loadStatus === 'success' && products.length > 0 && (
          <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <caption className="sr-only">Products</caption>
              <thead className="border-b border-line bg-cream text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Product</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Price</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Stock</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((product) => {
                  const archived = product.isActive === false
                  const busy = busyId === product._id
                  return (
                    <tr key={product._id} className={archived ? 'bg-cream/60' : ''}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ProductImage
                            src={product.image}
                            alt=""
                            loading="lazy"
                            className={`size-12 shrink-0 rounded-md bg-sand ${archived ? 'opacity-60' : ''}`}
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-ink">{product.name}</p>
                            <p className="text-ink-soft">
                              {categoryLabel(product.category)}
                              {product.featured && ' · Featured'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{formatLKR(product.price)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <StockLabel stock={product.stock} />
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                            archived ? 'bg-sand text-ink-soft' : 'bg-leaf/15 text-leaf'
                          }`}
                        >
                          {archived ? 'Archived' : 'In the shop'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Link
                            to={`/admin/products/${product._id}/edit`}
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex min-h-11 items-center rounded-md px-3 font-medium text-clay hover:bg-sand"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleArchived(product)}
                            disabled={busy}
                            aria-label={`${archived ? 'Restore' : 'Archive'} ${product.name}`}
                            className="min-h-11 cursor-pointer rounded-md px-3 font-medium text-ink-soft hover:bg-sand hover:text-ink disabled:cursor-wait disabled:opacity-50"
                          >
                            {archived ? 'Restore' : 'Archive'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setToDelete(product)}
                            disabled={busy}
                            aria-label={`Delete ${product.name}`}
                            className="min-h-11 cursor-pointer rounded-md px-3 font-medium text-red-700 hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title={`Delete ${toDelete?.name ?? 'product'}?`}
        confirmLabel="Delete product"
        busy={busyId !== null && busyId === toDelete?._id}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        This removes it for good. Products that are in past orders can’t be deleted; archive those instead to
        hide them from the shop.
      </ConfirmDialog>
    </div>
  )
}
