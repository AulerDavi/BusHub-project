import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api.js'
import Alerta from './Alerta.jsx'
import CampoSelect from './CampoSelect.jsx'
import FavoritarButton from './FavoritarButton.jsx'
import { TIPOS_DIA } from '../utils/tiposDia.js'
import '../styles/busca.css'

const TAMANHO_PAGINA = 50

function rotuloLinha(linha) {
  const sentido = linha.sentido ? ` (${linha.sentido})` : ''
  const inativa = linha.ativa === false ? ' [inativa]' : ''
  return `${linha.id} - ${linha.nome}${sentido}${inativa}`
}

// Formulário de busca: linha -> parada -> tipo de dia -> somente adaptados.
// Ao enviar, chama onBuscar({ linhaId, paradaId, tipoDia, adaptado }).
// tipoDia é '' quando o usuário quer todos os dias.
// Ao lado do botão de buscar fica o botão "Favoritar" (US11T08).
export default function BuscaHorarios({ onBuscar }) {
  // Linhas (paginadas, com "carregar mais")
  const [linhas, setLinhas] = useState([])
  const [paginaLinhas, setPaginaLinhas] = useState(0)
  const [temMaisLinhas, setTemMaisLinhas] = useState(false)
  const [carregandoLinhas, setCarregandoLinhas] = useState(true)
  const [erroLinhas, setErroLinhas] = useState(null)

  // Paradas da linha escolhida
  const [paradas, setParadas] = useState([])
  const [carregandoParadas, setCarregandoParadas] = useState(false)
  const [erroParadas, setErroParadas] = useState(null)
  const [tentativaParadas, setTentativaParadas] = useState(0)

  // Campos do formulário
  const [linhaId, setLinhaId] = useState('')
  const [paradaId, setParadaId] = useState('')
  const [tipoDia, setTipoDia] = useState('')
  const [adaptado, setAdaptado] = useState(false)
  const [erros, setErros] = useState({})

  const carregarLinhas = useCallback(async (pagina) => {
    setCarregandoLinhas(true)
    setErroLinhas(null)
    try {
      const resposta = await api.get('/linhas', { params: { page: pagina, size: TAMANHO_PAGINA } })
      const lista = Array.isArray(resposta) ? resposta : []
      // A página 0 substitui a lista (evita duplicar no StrictMode); as demais somam
      setLinhas((atual) => (pagina === 0 ? lista : [...atual, ...lista]))
      setPaginaLinhas(pagina)
      // A API não informa o total: se veio uma página cheia, pode haver mais
      setTemMaisLinhas(lista.length === TAMANHO_PAGINA)
    } catch (e) {
      setErroLinhas(e)
    } finally {
      setCarregandoLinhas(false)
    }
  }, [])

  useEffect(() => {
    carregarLinhas(0)
  }, [carregarLinhas])

  // Carrega as paradas sempre que a linha muda (ignora respostas de uma linha antiga)
  useEffect(() => {
    if (!linhaId) return undefined
    let ativo = true
    setCarregandoParadas(true)
    setErroParadas(null)
    api
      .get('/paradas', { params: { linhaId, size: 100 } })
      .then((resposta) => {
        if (!ativo) return
        const lista = Array.isArray(resposta) ? resposta : []
        setParadas(lista)
        // Se a linha tem uma só parada, já deixa escolhida
        if (lista.length === 1) setParadaId(String(lista[0].id))
      })
      .catch((e) => {
        if (ativo) setErroParadas(e)
      })
      .finally(() => {
        if (ativo) setCarregandoParadas(false)
      })
    return () => {
      ativo = false
    }
  }, [linhaId, tentativaParadas])

  function aoMudarLinha(e) {
    setLinhaId(e.target.value)
    setParadaId('')
    setParadas([])
    setErroParadas(null)
    setCarregandoParadas(false)
    setErros((x) => ({ ...x, linha: undefined, parada: undefined }))
  }

  function aoMudarParada(e) {
    setParadaId(e.target.value)
    setErros((x) => ({ ...x, parada: undefined }))
  }

  function enviar(ev) {
    ev.preventDefault()
    const novos = {}
    if (!linhaId) novos.linha = 'Escolha uma linha.'
    if (!paradaId) novos.parada = 'Escolha uma parada.'
    setErros(novos)
    if (Object.keys(novos).length > 0) return
    onBuscar({ linhaId: Number(linhaId), paradaId: Number(paradaId), tipoDia, adaptado })
  }

  const semParadas = linhaId && !carregandoParadas && !erroParadas && paradas.length === 0

  let ajudaParada
  if (!linhaId) ajudaParada = 'Escolha uma linha primeiro.'
  else if (carregandoParadas) ajudaParada = 'Carregando paradas...'
  else if (semParadas) ajudaParada = 'Esta linha não tem paradas cadastradas.'

  return (
    <form className="busca" onSubmit={enviar} noValidate aria-label="Buscar horários">
      {erroLinhas && (
        <Alerta>
          {erroLinhas.message}{' '}
          <button type="button" className="btn-secundario" onClick={() => carregarLinhas(paginaLinhas)}>
            Tentar de novo
          </button>
        </Alerta>
      )}
      {erroParadas && (
        <Alerta>
          {erroParadas.message}{' '}
          <button type="button" className="btn-secundario" onClick={() => setTentativaParadas((n) => n + 1)}>
            Tentar de novo
          </button>
        </Alerta>
      )}

      <div className="busca-grade">
        <div className="largo">
          <CampoSelect
            id="linha" label="Linha" value={linhaId} erro={erros.linha}
            onChange={aoMudarLinha}
            disabled={carregandoLinhas && linhas.length === 0}
            ajuda={carregandoLinhas && linhas.length === 0 ? 'Carregando linhas...' : undefined}
          >
            <option value="">Selecione uma linha</option>
            {linhas.map((l) => (
              <option key={l.id} value={l.id}>{rotuloLinha(l)}</option>
            ))}
          </CampoSelect>
          {temMaisLinhas && (
            <div className="carregar-mais">
              <button
                type="button" className="btn-secundario"
                onClick={() => carregarLinhas(paginaLinhas + 1)} disabled={carregandoLinhas}
              >
                {carregandoLinhas ? 'Carregando...' : `Carregar mais linhas (${linhas.length} carregadas)`}
              </button>
            </div>
          )}
        </div>

        <div className="largo">
          <CampoSelect
            id="parada" label="Parada" value={paradaId} erro={erros.parada}
            onChange={aoMudarParada}
            disabled={!linhaId || carregandoParadas || paradas.length === 0}
            ajuda={ajudaParada}
          >
            <option value="">Selecione uma parada</option>
            {paradas.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </CampoSelect>
        </div>

        <CampoSelect id="tipoDia" label="Tipo de dia" value={tipoDia} onChange={(e) => setTipoDia(e.target.value)}>
          <option value="">Todos os dias</option>
          {TIPOS_DIA.map((t) => (
            <option key={t.valor} value={t.valor}>{t.nome}</option>
          ))}
        </CampoSelect>

        <fieldset className="campo-grupo">
          <legend>Acessibilidade</legend>
          <label className="campo-check">
            <input
              type="checkbox" checked={adaptado}
              onChange={(e) => setAdaptado(e.target.checked)}
            />
            Somente horários adaptados
          </label>
        </fieldset>
      </div>

      <div className="busca-acoes">
        <button type="submit" className="btn-primario">Buscar horários</button>
        {/* key reseta o estado "Favoritada" quando a linha ou a parada mudam */}
        <FavoritarButton
          key={`${linhaId}-${paradaId}`}
          linhaId={linhaId ? Number(linhaId) : null}
          paradaId={paradaId ? Number(paradaId) : null}
        />
      </div>
    </form>
  )
}
