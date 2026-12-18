import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'

const STORAGE_KEY = 'hasthi-cart'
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
  // Start from whatever was saved in the browser last time
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart)

  // Save on every change so the cart survives a page reload
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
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
