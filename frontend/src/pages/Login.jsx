import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth.js'
import { api } from '../services/api.js'
import Campo from '../components/Campo.jsx'
import Alerta from '../components/Alerta.jsx'
import { emailValido, listarDetalhes } from '../utils/validacao.js'

export default function Login() {
  const { login, isAuthenticated, sessaoExpirada } = useAuth()
  const location = useLocation()
  const destino = location.state?.from?.pathname || '/'
  const recemCadastrado = Boolean(location.state?.cadastrado)

  const [email, setEmail] = useState(location.state?.email || '')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState({})
  const [erroApi, setErroApi] = useState(null)
  const [enviando, setEnviando] = useState(false)

  // Depois do login (ou se já estava logado), vai para a tela de onde veio
  if (isAuthenticated) return <Navigate to={destino} replace />

  function validar() {
    const e = {}
    if (!email.trim()) e.email = 'Informe o e-mail.'
    else if (!emailValido(email)) e.email = 'E-mail inválido.'
    if (!senha) e.senha = 'Informe a senha.'
    return e
  }

  async function enviar(ev) {
    ev.preventDefault()
    setErroApi(null)
    const e = validar()
    setErros(e)
    if (Object.keys(e).length > 0) return

    setEnviando(true)
    try {
      const dados = await api.post('/login', {
        body: { email: email.trim(), senha },
        auth: false,
      })
      if (!dados?.token) throw new Error('Resposta inesperada do servidor.')
      login(dados.token)
    } catch (err) {
      setErroApi(err)
      setEnviando(false)
    }
  }

  return (
    <section className="form-cartao">
      <h1>Entrar</h1>

      {recemCadastrado && <Alerta tipo="sucesso">Conta criada! Entre com seu e-mail e senha.</Alerta>}
      {sessaoExpirada && <Alerta tipo="info">Sua sessão expirou. Entre novamente.</Alerta>}
      {erroApi && <Alerta detalhes={listarDetalhes(erroApi.detalhes)}>{erroApi.message}</Alerta>}

      <form onSubmit={enviar} noValidate>
        <Campo
          id="email" label="E-mail" type="email" autoComplete="email"
          value={email} erro={erros.email}
          onChange={(e) => { setEmail(e.target.value); setErros((x) => ({ ...x, email: undefined })) }}
        />
        <Campo
          id="senha" label="Senha" type="password" autoComplete="current-password"
          value={senha} erro={erros.senha}
          onChange={(e) => { setSenha(e.target.value); setErros((x) => ({ ...x, senha: undefined })) }}
        />
        <button type="submit" className="btn-primario" disabled={enviando}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="form-rodape">Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
    </section>
  )
}
