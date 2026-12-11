import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth.js'

const linkClass = ({ isActive }) => (isActive ? 'menu-link ativo' : 'menu-link')

export default function Layout() {
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function sair() {
    navigate('/')
    logout()
  }

  return (
    <div className="app">
      <header className="topo">
        <NavLink to="/" className="marca">
          BusHub
        </NavLink>
        <nav className="menu" aria-label="Menu principal">
          <NavLink to="/" end className={linkClass}>Horários</NavLink>
          <NavLink to="/favoritas" className={linkClass}>Favoritas</NavLink>
          <NavLink to="/alertas" className={linkClass}>Alertas</NavLink>
        </nav>
        <nav className="conta" aria-label="Conta">
          {isAuthenticated ? (
            <button type="button" className="botao" onClick={sair}>Sair</button>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Entrar</NavLink>
              <NavLink to="/cadastro" className="botao">Cadastrar</NavLink>
            </>
          )}
        </nav>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>

      <footer className="rodape">BusHub - Aplicação em Desenvolvimento</footer>
    </div>
  )
}
