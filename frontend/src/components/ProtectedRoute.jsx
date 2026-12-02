import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth.js'

// Rota-pai das telas que exigem login. Sem token, vai para /login
// e guarda de onde o usuário veio para voltar depois do login.
export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}
