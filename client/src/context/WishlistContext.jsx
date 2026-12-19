import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getWishlist, removeFromWishlist, saveToWishlist, updateWishlistNote } from '../api/client.js'
import { useAuth } from './AuthContext.jsx'

const WishlistContext = createContext(null)

// The logged-in customer's saved products, loaded once after login.
// Changes show straight away and are undone if the server says no.
export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const userId = user?._id ?? null
  const [state, setState] = useState({ userId: null, status: 'idle', items: [] })

  // Load the list after login (or a reload while logged in)
  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    getWishlist({ signal: controller.signal })
      .then((data) => setState({ userId, status: 'ready', items: data.items }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ userId, status: 'error', items: [] })
      })
    return () => controller.abort()
  }, [userId])

  // Until this user's list has arrived it counts as loading. After logout the
  // old list is ignored, so the next person using this browser doesn't see it.
  const current = !userId
    ? { status: 'idle', items: [] }
    : state.userId === userId
      ? state
      : { status: 'loading', items: [] }
  const items = current.items

  const setItems = useCallback((change) => setState((s) => ({ ...s, items: change(s.items) })), [])

  // Puts a saved item back in place (used to undo a failed change)
  const restore = useCallback(
    (item) => setItems((list) => [item, ...list.filter((i) => i.productId !== item.productId)]),
    [setItems],
  )

  const value = useMemo(() => {
    const find = (productId) => items.find((i) => i.productId === productId)

    async function add(product, note = '') {
      const placeholder = {
        productId: product._id,
        note,
        savedAt: new Date().toISOString(),
        product,
        available: true,
      }
      setItems((list) => [placeholder, ...list.filter((i) => i.productId !== product._id)])
      try {
        const { item } = await saveToWishlist(product._id, note)
        setItems((list) => list.map((i) => (i.productId === product._id ? item : i)))
      } catch (error) {
        setItems((list) => list.filter((i) => i.productId !== product._id))
        throw error
      }
    }

    async function remove(productId) {
      const old = find(productId)
      setItems((list) => list.filter((i) => i.productId !== productId))
      try {
        await removeFromWishlist(productId)
      } catch (error) {
        if (old) restore(old)
        throw error
      }
      return old
    }

    async function setNote(productId, note) {
      const { item } = await updateWishlistNote(productId, note)
      setItems((list) => list.map((i) => (i.productId === productId ? item : i)))
      return item
    }

    return {
      items,
      status: current.status,
      count: items.length,
      isSaved: (productId) => Boolean(find(productId)),
      add,
      remove,
      setNote,
      toggle: (product) => (find(product._id) ? remove(product._id) : add(product)),
    }
  }, [items, current.status, setItems, restore])

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) throw new Error('useWishlist must be used inside <WishlistProvider>')
  return context
}
