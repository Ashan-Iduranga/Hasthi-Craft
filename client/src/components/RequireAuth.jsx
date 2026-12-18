import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import Spinner from './Spinner.jsx'

// Wrap a page that needs a logged-in user. Guests are sent to /login, and
// come back to this page after logging in.
export default function RequireAuth({ children }) {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'checking') return <Spinner label="Checking your account" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}
