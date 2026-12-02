// TEMPORÁRIO: serve só para testar a US11T03. A US11T04 substitui este arquivo pelo formulário real.
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth.js'
import { api } from '../services/api.js'

export default function Login() {
  const { login, isAuthenticated, sessaoExpirada } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = location.state?.from?.pathname || '/'

  return (
    <section>
      <h1>Entrar</h1>
      {sessaoExpirada && <p role="alert">Sua sessão expirou. Entre novamente.</p>}
      <p className="aviso">Formulário em construção - botões de teste da US11T03:</p>
      <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => { login('token-falso-de-teste'); navigate(destino, { replace: true }) }}>
          Simular login
        </button>
        <button onClick={() => api.get('/rotas-favoritas').catch((e) => alert(e.message))}>
          Testar sessão expirada
        </button>
      </p>
      <p>Logado: {isAuthenticated ? 'sim' : 'não'} | Destino após login: {destino}</p>
    </section>
  )
}
