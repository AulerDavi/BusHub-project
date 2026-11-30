const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '')
const TOKEN_KEY = 'token'

// ---------- Token (guardado no localStorage) ----------
export const tokenStorage = {
  get() {
    try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
  },
  set(token) {
    try { localStorage.setItem(TOKEN_KEY, token) } catch { /* ignora */ }
  },
  remove() {
    try { localStorage.removeItem(TOKEN_KEY) } catch { /* ignora */ }
  },
}

let aoExpirarSessao = () => {}
export function setUnauthorizedHandler(fn) {
  aoExpirarSessao = typeof fn === 'function' ? fn : () => {}
}

// ---------- Erro padrão ----------
// status: código HTTP (0 = sem conexão)
// message: texto pronto para mostrar na tela
// detalhes: campo "detalhes" da API (erros de validação), se existir
export class ApiError extends Error {
  constructor(status, message, detalhes = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detalhes = detalhes
  }
}

// ---------- Funções internas ----------
function montarUrl(path, params) {
  const url = new URL(BASE_URL + (path.startsWith('/') ? path : '/' + path))
  if (params) {
    Object.entries(params).forEach(([chave, valor]) => {
      if (valor !== undefined && valor !== null && valor !== '') {
        url.searchParams.set(chave, String(valor))
      }
    })
  }
  return url.toString()
}

async function enviar(url, method, body, token) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  try {
    return await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    // Backend desligado, URL errada ou bloqueio de CORS
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.')
  }
}

// Lê o corpo da resposta sem quebrar quando ele vem vazio (204, 401 do Spring Security)
async function lerCorpo(resp) {
  const texto = await resp.text()
  if (!texto) return null
  try { return JSON.parse(texto) } catch { return texto }
}

function mensagemPadrao(status) {
  if (status === 400) return 'Dados inválidos. Confira os campos e tente de novo.'
  if (status === 401) return 'Sessão expirada. Entre novamente.'
  if (status === 403) return 'Você não tem permissão para fazer isso.'
  if (status === 404) return 'Não encontrado.'
  if (status === 409) return 'Esse registro já existe.'
  if (status >= 500) return 'Erro no servidor. Tente novamente em instantes.'
  return 'Não foi possível concluir a operação.'
}

// ---------- Função central ----------
async function request(path, { method = 'GET', body, params, auth = true } = {}) {
  const url = montarUrl(path, params)
  const token = auth ? tokenStorage.get() : null

  let resp = await enviar(url, method, body, token)
  let sessaoExpirada = false

  // Token vencido/inválido: o Spring responde 401 SEM corpo, até em rotas públicas.
  // Limpamos o token e tentamos uma vez sem ele (rotas públicas voltam a funcionar).
  if (resp.status === 401 && token) {
    const corpo401 = await lerCorpo(resp.clone())
    if (corpo401 === null) {
      sessaoExpirada = true
      tokenStorage.remove()
      resp = await enviar(url, method, body, null)
    }
  }

  const dados = await lerCorpo(resp)

  if (resp.ok) {
    if (sessaoExpirada) aoExpirarSessao()
    return dados
  }

  if (resp.status === 401 && (sessaoExpirada || (token && dados === null))) {
    aoExpirarSessao()
  }

  // Erros da API: { timestamp, status, erro, mensagem, caminho, detalhes }
  const mensagem = dados && typeof dados === 'object' && dados.mensagem
    ? dados.mensagem
    : mensagemPadrao(resp.status)
  const detalhes = dados && typeof dados === 'object' ? dados.detalhes ?? null : null
  throw new ApiError(resp.status, mensagem, detalhes)
}

export const api = {
  get: (path, opcoes) => request(path, { ...opcoes, method: 'GET' }),
  post: (path, opcoes) => request(path, { ...opcoes, method: 'POST' }),
  put: (path, opcoes) => request(path, { ...opcoes, method: 'PUT' }),
  delete: (path, opcoes) => request(path, { ...opcoes, method: 'DELETE' }),
}
