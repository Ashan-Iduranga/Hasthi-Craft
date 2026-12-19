import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import RequireAdmin from './components/RequireAdmin.jsx'
import Spinner from './components/Spinner.jsx'

// Pages are downloaded when they are first opened; the home page comes with the first load
const ProductDetails = lazy(() => import('./pages/ProductDetails.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Login = lazy(() => import('./pages/Login.jsx'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const MyOrders = lazy(() => import('./pages/MyOrders.jsx'))
const OrderDetails = lazy(() => import('./pages/OrderDetails.jsx'))
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'))
const Account = lazy(() => import('./pages/Account.jsx'))
const Credits = lazy(() => import('./pages/Credits.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

// Admin pages are loaded only when an admin opens them, so shoppers don't download them
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'))
const AdminProducts = lazy(() => import('./pages/admin/Products.jsx'))
const ProductForm = lazy(() => import('./pages/admin/ProductForm.jsx'))
const AdminOrders = lazy(() => import('./pages/admin/Orders.jsx'))
const AdminOrderDetail = lazy(() => import('./pages/admin/OrderDetail.jsx'))

export default function App() {
  return (
    <Routes>
      {/* Every page shares the header and footer from Layout */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products/:slug" element={<ProductDetails />} />
        <Route path="cart" element={<Cart />} />
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="register" element={<Register />} />
        {/* These pages need a logged-in user; guests go to /login first */}
        <Route path="checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
        <Route path="orders" element={<RequireAuth><MyOrders /></RequireAuth>} />
        <Route path="orders/:id" element={<RequireAuth><OrderDetails /></RequireAuth>} />
        <Route path="wishlist" element={<RequireAuth><Wishlist /></RequireAuth>} />
        <Route path="account" element={<RequireAuth><Account /></RequireAuth>} />
        <Route path="credits" element={<Credits />} />
        {/* Shop admin: admin accounts only (the server checks the role too) */}
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <Suspense fallback={<Spinner label="Loading the admin panel" />}>
                <AdminLayout />
              </Suspense>
            </RequireAdmin>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
