import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import Alerta from '../components/Alerta.jsx'
import StatusLinha from '../components/StatusLinha.jsx'

// Busca GET {base}/{id} para cada id e devolve { [id]: objeto }. Falhas viram "sem nome".
async function buscarPorIds(base, ids) {
  const resultados = await Promise.allSettled(ids.map((id) => api.get(`${base}/${id}`)))
  const mapa = {}
  resultados.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value) mapa[ids[i]] = r.value
  })
  return mapa
}

// Completa nome/sentido da linha e nome da parada quando a API só devolve os ids.
async function enriquecer(lista) {
  const linhaIds = [...new Set(lista.filter((f) => !f.linhaNome).map((f) => f.linhaId))]
  const paradaIds = [...new Set(lista.filter((f) => !f.paradaNome).map((f) => f.paradaId))]
  const [linhas, paradas] = await Promise.all([
    buscarPorIds('/linhas', linhaIds),
    buscarPorIds('/paradas', paradaIds),
  ])
  return lista.map((f) => ({
    ...f,
    linhaNome: f.linhaNome ?? linhas[f.linhaId]?.nome,
    linhaSentido: f.linhaSentido ?? linhas[f.linhaId]?.sentido,
    paradaNome: f.paradaNome ?? paradas[f.paradaId]?.nome,
  }))
}

function rotulo(f) {
  const sentido = f.linhaSentido ? ` (${f.linhaSentido})` : ''
  const linha = f.linhaNome ? `${f.linhaId} - ${f.linhaNome}${sentido}` : `Linha ${f.linhaId}`
  const parada = f.paradaNome ?? `Parada ${f.paradaId}`
  return `${linha} → ${parada}`
}

export default function Favoritas() {
  const [favoritas, setFavoritas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [removendoId, setRemovendoId] = useState(null)

  useEffect(() => {
    let ativo = true
    api
      .get('/rotas-favoritas')
      .then((resposta) => enriquecer(Array.isArray(resposta) ? resposta : []))
      .then((lista) => {
        if (ativo) setFavoritas(lista)
      })
      .catch((e) => {
        if (ativo) setErro(e)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [])

  async function remover(id) {
    setRemovendoId(id)
    setErro(null)
    try {
      await api.delete(`/rotas-favoritas/${id}`)
      setFavoritas((lista) => lista.filter((f) => f.id !== id))
    } catch (e) {
      setErro(e)
    } finally {
      setRemovendoId(null)
    }
  }

  return (
    <section>
      <h1>Rotas favoritas</h1>

      {erro && <Alerta>{erro.message || 'Algo deu errado. Tente novamente.'}</Alerta>}

      {carregando ? (
        <p>Carregando...</p>
      ) : favoritas.length === 0 ? (
        <p>Você ainda não favoritou nenhuma rota.</p>
      ) : (
        <ul className="lista-favoritas">
          {favoritas.map((f) => (
            <li key={f.id}>
              <span>{rotulo(f)}</span>{' '}
              <button
                type="button"
                className="btn-secundario"
                onClick={() => remover(f.id)}
                disabled={removendoId === f.id}
                aria-label={`Remover ${rotulo(f)} dos favoritos`}
              >
                {removendoId === f.id ? 'Removendo...' : 'Remover'}
              </button>
              <StatusLinha linhaId={f.linhaId} compacto />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
