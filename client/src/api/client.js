// Small wrapper around fetch for the Express API.
// In development Vite forwards /api to http://localhost:5000 (see vite.config.js).

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    })
  } catch {
    throw new Error('Could not reach the server. Is it running?')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`)
  }
  return data
}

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
