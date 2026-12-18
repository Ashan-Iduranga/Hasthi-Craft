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

async function request(path, { body, headers, ...options } = {}) {
  const token = getToken()
  let res
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Could not reach the server. Is it running?')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized()
    const error = new Error(data?.message || `Request failed (${res.status})`)
    error.status = res.status
    throw error
  }
  return data
}

// ---------- Products ----------
export function getProducts({ category, featured } = {}, options) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (featured) params.set('featured', 'true')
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
