import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// Uso: const { isAuthenticated, token, login, logout, sessaoExpirada } = useAuth()
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro do <AuthProvider>')
  return ctx
}
