import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { LazyMotion, MotionConfig } from 'motion/react'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { WishlistProvider } from './context/WishlistContext.jsx'
import { CartUIProvider } from './context/CartUIContext.jsx'
import App from './App.jsx'
import './index.css'

// Animation code arrives in its own small file after the first paint
const loadMotionFeatures = () => import('./motionFeatures.js').then((module) => module.default)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      {/* reducedMotion="user" turns animations off for people who ask their OS for less motion */}
      <MotionConfig reducedMotion="user">
        {/* strict: use the small "m" component everywhere (a full "motion" component would undo the saving) */}
        <LazyMotion features={loadMotionFeatures} strict>
        {/* Auth comes first: the cart needs to know who is logged in to sync */}
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              {/* The cart panel and "added" message (needs the router to close on page change) */}
              <CartUIProvider>
                <App />
              </CartUIProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
        </LazyMotion>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
)
