import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { useLocation } from 'react-router'

// Shared state for the cart panel (slides in from the right) and the
// "Added to your cart" message, so any page can open them.
// Each remembers the page it was opened on, so going to another page closes it.
const CartUIContext = createContext(null)

export function CartUIProvider({ children }) {
  const { pathname } = useLocation()
  const [drawerPath, setDrawerPath] = useState(null)
  // { id, path, product, quantity } of the last item added; id restarts the message timer
  const [lastAdded, setLastAdded] = useState(null)

  const drawerOpen = drawerPath === pathname
  const added = lastAdded?.path === pathname ? lastAdded : null

  const openCart = useCallback(() => {
    setLastAdded(null)
    setDrawerPath(pathname)
  }, [pathname])
  const closeCart = useCallback(() => setDrawerPath(null), [])
  const notifyAdded = useCallback(
    (product, quantity = 1) => setLastAdded({ id: Date.now(), path: pathname, product, quantity }),
    [pathname],
  )
  const dismissAdded = useCallback(() => setLastAdded(null), [])
  // After the message slides away: forget it if it belonged to a page we left
  // (otherwise coming back would show it again). A newer message is kept.
  const forgetStaleAdded = useCallback(
    () => setLastAdded((current) => (current && current.path !== pathname ? null : current)),
    [pathname],
  )

  const value = useMemo(
    () => ({ drawerOpen, openCart, closeCart, added, notifyAdded, dismissAdded, forgetStaleAdded }),
    [drawerOpen, openCart, closeCart, added, notifyAdded, dismissAdded, forgetStaleAdded],
  )
  return <CartUIContext.Provider value={value}>{children}</CartUIContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCartUI() {
  const context = useContext(CartUIContext)
  if (!context) throw new Error('useCartUI must be used inside <CartUIProvider>')
  return context
}
