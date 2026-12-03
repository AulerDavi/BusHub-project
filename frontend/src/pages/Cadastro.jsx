import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth.js'
import { api } from '../services/api.js'
import Campo from '../components/Campo.jsx'
import Alerta from '../components/Alerta.jsx'
import { emailValido, listarDetalhes } from '../utils/validacao.js'

export default function Cadastro() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [erros, setErros] = useState({})
  const [erroApi, setErroApi] = useState(null)
  const [enviando, setEnviando] = useState(false)

  if (isAuthenticated) return <Navigate to="/" replace />

  function validar() {
    const e = {}
    if (!nome.trim()) e.nome = 'Informe o nome.'
    if (!email.trim()) e.email = 'Informe o e-mail.'
    else if (!emailValido(email)) e.email = 'E-mail inválido.'
    if (!senha) e.senha = 'Informe a senha.'
    else if (senha.length < 6) e.senha = 'A senha deve ter pelo menos 6 caracteres.'
    if (!confirmar) e.confirmar = 'Repita a senha.'
    else if (confirmar !== senha) e.confirmar = 'As senhas não são iguais.'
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
      await api.post('/usuarios', {
        body: { nome: nome.trim(), email: email.trim(), senha },
        auth: false,
      })
      // Conta criada: vai para o login com o e-mail já preenchido
      navigate('/login', { replace: true, state: { cadastrado: true, email: email.trim() } })
    } catch (err) {
      setErroApi(err)
      setEnviando(false)
    }
  }

  function alterar(setter, campo) {
    return (e) => {
      setter(e.target.value)
      setErros((x) => ({ ...x, [campo]: undefined }))
    }
  }

  return (
    <section className="form-cartao">
      <h1>Criar conta</h1>

      {erroApi && <Alerta detalhes={listarDetalhes(erroApi.detalhes)}>{erroApi.message}</Alerta>}

      <form onSubmit={enviar} noValidate>
        <Campo id="nome" label="Nome" autoComplete="name"
          value={nome} erro={erros.nome} onChange={alterar(setNome, 'nome')} />
        <Campo id="email" label="E-mail" type="email" autoComplete="email"
          value={email} erro={erros.email} onChange={alterar(setEmail, 'email')} />
        <Campo id="senha" label="Senha (mínimo 6 caracteres)" type="password" autoComplete="new-password"
          value={senha} erro={erros.senha} onChange={alterar(setSenha, 'senha')} />
        <Campo id="confirmar" label="Repita a senha" type="password" autoComplete="new-password"
          value={confirmar} erro={erros.confirmar} onChange={alterar(setConfirmar, 'confirmar')} />
        <button type="submit" className="btn-primario" disabled={enviando}>
          {enviando ? 'Criando conta...' : 'Criar conta'}
        </button>
      </form>

      <p className="form-rodape">Já tem conta? <Link to="/login">Entrar</Link></p>
    </section>
  )
}
