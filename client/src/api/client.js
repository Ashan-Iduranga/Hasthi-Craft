// Small wrapper around fetch for the Express API.
// In development Vite forwards /api to http://localhost:5000 (see vite.config.js).

const TOKEN_KEY = 'hasthi-token'

// The login token is kept in localStorage so a reload keeps you logged in
export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

// AuthContext sets this so an expired token logs the user out everywhere
let onUnauthorized = null
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

// Sends a request with the login token. Throws on network errors.
async function send(path, { body, headers, ...options } = {}) {
  const token = getToken()
  try {
    const res = await fetch(`/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { res, token }
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Could not reach the server. Is it running?')
  }
}

// Turns a failed response into an Error with the server's message
function failure(res, data, token) {
  if (res.status === 401 && token && onUnauthorized) onUnauthorized()
  const error = new Error(data?.message || `Request failed (${res.status})`)
  error.status = res.status
  error.data = data // extra details from the server, e.g. { field, expired }
  return error
}

async function request(path, options) {
  const { res, token } = await send(path, options)
  const data = await res.json().catch(() => null)
  if (!res.ok) throw failure(res, data, token)
  return data
}

// Downloads a file (e.g. a PDF) and hands it to the browser as a download
async function download(path, filename) {
  const { res, token } = await send(path)
  if (!res.ok) throw failure(res, await res.json().catch(() => null), token)
  const url = URL.createObjectURL(await res.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  // Give the browser a moment to start the download before freeing the file
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

// ---------- Products ----------
// sort: featured | price-asc | price-desc | rating | newest.  q: search text
export function getProducts({ category, featured, sort, q, limit } = {}, options) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (featured) params.set('featured', 'true')
  if (sort) params.set('sort', sort)
  if (q) params.set('q', q)
  if (limit) params.set('limit', String(limit))
  const query = params.toString()
  return request(`/products${query ? `?${query}` : ''}`, options)
}

export function getProduct(slug, options) {
  return request(`/products/${encodeURIComponent(slug)}`, options)
}

// ---------- Auth ----------
export const registerUser = (details) => request('/auth/register', { method: 'POST', body: details })
export const loginUser = (details) => request('/auth/login', { method: 'POST', body: details })
export const getMe = (options) => request('/auth/me', options)
export const requestResetCode = (email) => request('/auth/forgot-password', { method: 'POST', body: { email } })
export const resetPassword = (details) => request('/auth/reset-password', { method: 'POST', body: details })

// ---------- Saved cart (logged-in users) ----------
// The server only needs product ids and quantities
const toCartPayload = (items) => ({
  items: items.map((item) => ({ product: item._id, quantity: item.quantity })),
})
export const getSavedCart = (options) => request('/cart', options)
export const saveCart = (items) => request('/cart', { method: 'PUT', body: toCartPayload(items) })

// ---------- Orders ----------
export const placeOrder = (items, shippingAddress) =>
  request('/orders', { method: 'POST', body: { ...toCartPayload(items), shippingAddress } })
export const getMyOrders = (options) => request('/orders/mine', options)
export const getOrder = (id, options) => request(`/orders/${encodeURIComponent(id)}`, options)
// Only works while the order is still "Order received"
export const cancelMyOrder = (id) => request(`/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' })

// PDF invoice. admin: true uses the admin route, so admins can get any order's invoice.
export function downloadInvoice(id, { admin = false } = {}) {
  const base = admin ? '/admin/orders' : '/orders'
  const shortId = String(id).slice(-8).toUpperCase()
  return download(`${base}/${encodeURIComponent(id)}/invoice`, `hasthi-crafts-invoice-${shortId}.pdf`)
}

// ---------- Admin (needs an admin account) ----------
const query = (params) => {
  const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value))
  return search.size ? `?${search}` : ''
}
export const getAdminSummary = (options) => request('/admin/summary', options)
export const getStockAlerts = (options) => request('/admin/stock-alerts', options)
export const getAdminProducts = ({ status, q } = {}, options) => request(`/admin/products${query({ status, q })}`, options)
export const getAdminProduct = (id, options) => request(`/admin/products/${encodeURIComponent(id)}`, options)
export const createProduct = (details) => request('/admin/products', { method: 'POST', body: details })
export const updateProduct = (id, changes) =>
  request(`/admin/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes })
export const deleteProduct = (id) => request(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' })
export const getAdminOrders = ({ status, page } = {}, options) =>
  request(`/admin/orders${query({ status, page: page > 1 ? page : '' })}`, options)
export const getAdminOrder = (id, options) => request(`/admin/orders/${encodeURIComponent(id)}`, options)
export const updateOrderStatus = (id, status) =>
  request(`/admin/orders/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } })

// ---------- Reviews ----------
export const getRecentReviews = (options) => request('/reviews/recent', options)
export const getReviews = (slug, options) => request(`/products/${encodeURIComponent(slug)}/reviews`, options)
export const addReview = (slug, details) =>
  request(`/products/${encodeURIComponent(slug)}/reviews`, { method: 'POST', body: details })
export const editReview = (id, details) => request(`/reviews/${encodeURIComponent(id)}`, { method: 'PATCH', body: details })
export const removeReview = (id) => request(`/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' })

// ---------- Wishlist (logged-in users) ----------
export const getWishlist = (options) => request('/wishlist', options)
export const saveToWishlist = (productId, note) => request('/wishlist', { method: 'POST', body: { productId, note } })
export const updateWishlistNote = (productId, note) =>
  request(`/wishlist/${encodeURIComponent(productId)}`, { method: 'PATCH', body: { note } })
export const removeFromWishlist = (productId) =>
  request(`/wishlist/${encodeURIComponent(productId)}`, { method: 'DELETE' })

// ---------- Profile (logged-in users) ----------
export const updateProfile = (details) => request('/profile', { method: 'PATCH', body: details })
export const changePassword = (details) => request('/profile/password', { method: 'PUT', body: details })
export const getAddresses = (options) => request('/profile/addresses', options)
export const addAddress = (address) => request('/profile/addresses', { method: 'POST', body: address })
export const updateAddress = (id, changes) =>
  request(`/profile/addresses/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes })
export const deleteAddress = (id) => request(`/profile/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' })
