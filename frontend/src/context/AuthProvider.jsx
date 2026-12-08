import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth.js'
import { tokenStorage, setUnauthorizedHandler } from '../services/api.js'

// Lê o "exp" (em ms) do payload do JWT. Se não der para ler, devolve null.
function lerExpiracao(token) {
  try {
    const payload = token.split('.')[1]
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return typeof json.exp === 'number' ? json.exp * 1000 : null
  } catch {
    return null
  }
}

// Token salvo de uma visita anterior (descarta se já venceu)
function tokenInicial() {
  const token = tokenStorage.get()
  if (!token) return null
  const exp = lerExpiracao(token)
  if (exp && exp <= Date.now()) {
    tokenStorage.remove()
    return null
  }
  return token
}

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(tokenInicial)
  const [sessaoExpirada, setSessaoExpirada] = useState(false)

  // Guarda o token (localStorage + estado) depois de um login bem-sucedido
  const login = useCallback((novoToken) => {
    tokenStorage.set(novoToken)
    setSessaoExpirada(false)
    setToken(novoToken)
  }, [])

  // Saída voluntária
  const logout = useCallback(() => {
    tokenStorage.remove()
    setToken(null)
  }, [])

  // Saída porque o token venceu ou foi recusado pela API
  const expirar = useCallback(() => {
    tokenStorage.remove()
    setToken(null)
    setSessaoExpirada(true)
  }, [])

  // O api.js avisa aqui quando recebe 401 (token vencido/inválido)
  useEffect(() => {
    setUnauthorizedHandler(expirar)
    return () => setUnauthorizedHandler(null)
  }, [expirar])

  // Sai sozinho quando o token (1 h) vence, mesmo sem nenhuma chamada à API
  useEffect(() => {
    if (!token) return undefined
    const exp = lerExpiracao(token)
    if (!exp) return undefined
    const id = setTimeout(expirar, Math.max(exp - Date.now(), 0))
    return () => clearTimeout(id)
  }, [token, expirar])

  // Login/logout em outra aba reflete nesta
  useEffect(() => {
    const aoMudar = (e) => {
      if (e.key === 'token' || e.key === null) setToken(tokenStorage.get())
    }
    window.addEventListener('storage', aoMudar)
    return () => window.removeEventListener('storage', aoMudar)
  }, [])

  const value = useMemo(
    () => ({ token, isAuthenticated: Boolean(token), sessaoExpirada, login, logout }),
    [token, sessaoExpirada, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
