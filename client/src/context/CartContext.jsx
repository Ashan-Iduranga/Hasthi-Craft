import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { getSavedCart, saveCart } from '../api/client.js'
import { useAuth } from './AuthContext.jsx'

const STORAGE_KEY = 'hasthi-cart'
const SAVE_DELAY_MS = 400
const CartContext = createContext(null)

// Each cart item keeps just what the cart page needs to show it
function toCartItem(product, quantity) {
  return {
    _id: product._id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: product.image,
    stock: product.stock,
    quantity,
  }
}

const clampQty = (qty, stock) => Math.max(1, Math.min(qty, stock ?? qty))

// Joins the browser cart with the cart saved on the server after logging in.
// For an item in both, the larger quantity wins (not the sum), so logging in
// again or reloading the page never doubles anything. Price and stock come
// from the server copy because it is fresher.
function mergeCarts(local, saved) {
  const merged = new Map(saved.map((item) => [item._id, item]))
  for (const item of local) {
    const fromServer = merged.get(item._id)
    merged.set(
      item._id,
      fromServer
        ? { ...fromServer, quantity: clampQty(Math.max(item.quantity, fromServer.quantity), fromServer.stock) }
        : item,
    )
  }
  return [...merged.values()]
}

function cartReducer(items, action) {
  switch (action.type) {
    case 'ADD': {
      const { product, quantity = 1 } = action
      const existing = items.find((item) => item._id === product._id)
      if (existing) {
        return items.map((item) =>
          item._id === product._id
            ? { ...item, quantity: clampQty(item.quantity + quantity, product.stock) }
            : item,
        )
      }
      return [...items, toCartItem(product, clampQty(quantity, product.stock))]
    }
    case 'UPDATE_QTY':
      return items.map((item) =>
        item._id === action.id ? { ...item, quantity: clampQty(action.quantity, item.stock) } : item,
      )
    case 'REMOVE':
      return items.filter((item) => item._id !== action.id)
    case 'REPLACE':
      return action.items
    case 'CLEAR':
      return []
    default:
      return items
  }
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const userId = user?._id ?? null

  // Start from whatever was saved in the browser last time
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart)
  const itemsRef = useRef(items)
  // Id of the user whose saved cart has been merged in. Saving to the server
  // waits for this, so an empty browser cart never overwrites the saved one.
  const syncedUser = useRef(null)

  // Save on every change so the cart survives a page reload
  useEffect(() => {
    itemsRef.current = items
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  // After login (or a reload while logged in), merge in the saved cart
  useEffect(() => {
    syncedUser.current = null
    if (!userId) return
    const controller = new AbortController()
    getSavedCart({ signal: controller.signal })
      .then((data) => {
        dispatch({ type: 'REPLACE', items: mergeCarts(itemsRef.current, data.items) })
        syncedUser.current = userId
      })
      .catch(() => {
        // Server unreachable or request aborted: keep the browser cart as it is
      })
    return () => controller.abort()
  }, [userId])

  // While logged in, save changes to the server (waits for a short pause,
  // so pressing + five times sends one request, not five)
  useEffect(() => {
    if (!userId || syncedUser.current !== userId) return
    const timer = setTimeout(() => {
      saveCart(items).catch(() => {
        // Not critical: the browser copy is still saved, and the next change retries
      })
    }, SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [items, userId])

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      quantityOf: (id) => items.find((item) => item._id === id)?.quantity ?? 0,
      addToCart: (product, quantity = 1) => dispatch({ type: 'ADD', product, quantity }),
      updateQuantity: (id, quantity) => dispatch({ type: 'UPDATE_QTY', id, quantity }),
      removeFromCart: (id) => dispatch({ type: 'REMOVE', id }),
      clearCart: () => dispatch({ type: 'CLEAR' }),
    }),
    [items],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside <CartProvider>')
  return context
}
