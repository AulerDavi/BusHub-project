import { NavLink, Outlet } from 'react-router-dom'

const linkClass = ({ isActive }) => (isActive ? 'menu-link ativo' : 'menu-link')

export default function Layout() {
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
          <NavLink to="/login" className={linkClass}>Entrar</NavLink>
          <NavLink to="/cadastro" className="botao">Cadastrar</NavLink>
        </nav>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>

      <footer className="rodape">Solução em Desenvolvimento</footer>
    </div>
  )
}
