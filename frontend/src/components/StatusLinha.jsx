import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../services/api.js'
import Alerta from './Alerta.jsx'
import '../styles/status-linha.css'

const INTERVALO_MS = 5000

// Rótulos amigáveis. Status desconhecidos aparecem formatados (EM_OPERACAO -> Em operacao).
const ROTULOS_STATUS = {
  EM_OPERACAO: 'Em operação',
  OPERANDO: 'Em operação',
  ATRASADO: 'Atrasado',
  PARADO: 'Parado',
  FORA_DE_OPERACAO: 'Fora de operação',
  INATIVA: 'Linha inativa',
}

function formatarStatus(status) {
  if (!status) return 'Status indisponível'
  if (ROTULOS_STATUS[status]) return ROTULOS_STATUS[status]
  const texto = String(status).replace(/_/g, ' ').toLowerCase()
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// Aceita { veiculo: { placa, prefixo, id } } ou campos soltos; null/vazio = sem informação de veículo.
function extrairVeiculo(dados) {
  const v = dados?.veiculo ?? null
  const placa = v?.placa ?? dados?.placa ?? null
  const prefixo = v?.prefixo ?? dados?.prefixo ?? null
  if (!placa && !prefixo) return null
  return { placa, prefixo }
}

// Consulta GET /linhas/{id}/status a cada 5 segundos e mostra o status da linha.
// Uso: <StatusLinha linhaId={consulta.linhaId} />  (compacto = versão de uma linha para listas)
export default function StatusLinha({ linhaId, compacto = false }) {
  const [dados, setDados] = useState(null)
  const [semInformacao, setSemInformacao] = useState(false) // 404: linha sem status/veículo
  const [erro, setErro] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [atualizadoEm, setAtualizadoEm] = useState(null)
  const emAndamento = useRef(false)

  const buscar = useCallback(
    async (ativoRef) => {
      if (emAndamento.current) return // evita requisições sobrepostas
      emAndamento.current = true
      try {
        const resposta = await api.get(`/linhas/${linhaId}/status`)
        if (!ativoRef.valor) return
        setDados(resposta ?? null)
        setSemInformacao(false)
        setErro(null)
        setAtualizadoEm(new Date())
      } catch (e) {
        if (!ativoRef.valor) return
        if (e.status === 404) {
          setDados(null)
          setSemInformacao(true)
          setErro(null)
          setAtualizadoEm(new Date())
        } else {
          setErro(e) // mantém o último status exibido
        }
      } finally {
        emAndamento.current = false
        if (ativoRef.valor) setCarregando(false)
      }
    },
    [linhaId],
  )

  useEffect(() => {
    if (!linhaId) return undefined
    const ativoRef = { valor: true }
    setDados(null)
    setSemInformacao(false)
    setErro(null)
    setCarregando(true)
    setAtualizadoEm(null)

    buscar(ativoRef)
    const timer = setInterval(() => {
      if (!document.hidden) buscar(ativoRef) // pausa com a aba em segundo plano
    }, INTERVALO_MS)

    return () => {
      ativoRef.valor = false
      emAndamento.current = false
      clearInterval(timer)
    }
  }, [linhaId, buscar])

  if (!linhaId) return null

  const veiculo = extrairVeiculo(dados)
  const hora = atualizadoEm?.toLocaleTimeString('pt-BR')

  if (compacto) {
    let texto
    if (carregando) texto = 'Carregando status...'
    else if (semInformacao) texto = 'Sem informação de status no momento'
    else if (dados) {
      const textoVeiculo = veiculo
        ? `Veículo ${[veiculo.prefixo, veiculo.placa].filter(Boolean).join(' · ')}`
        : 'Sem informação de veículo'
      texto = `${formatarStatus(dados.status)} · ${textoVeiculo}`
    } else texto = 'Status indisponível no momento'
    return (
      <p className="status-linha-compacto" role="status" aria-live="polite">
        {texto}
        {erro ? ' (falha ao atualizar)' : ''}
      </p>
    )
  }

  return (
    <div className="status-linha" role="status" aria-live="polite">
      <h2 className="status-linha-titulo">Status da linha</h2>

      {carregando && <p>Carregando status...</p>}

      {!carregando && semInformacao && (
        <p className="status-linha-vazio">Esta linha não tem informação de status no momento.</p>
      )}

      {!carregando && !semInformacao && dados && (
        <>
          <p className="status-linha-valor">{formatarStatus(dados.status)}</p>
          {veiculo ? (
            <p className="status-linha-veiculo">
              Veículo: {[veiculo.prefixo, veiculo.placa].filter(Boolean).join(' · ')}
            </p>
          ) : (
            <p className="status-linha-vazio">Sem informação de veículo no momento.</p>
          )}
        </>
      )}

      {!carregando && !semInformacao && !dados && !erro && (
        <p className="status-linha-vazio">Status indisponível no momento.</p>
      )}

      {erro && (
        <Alerta>
          Não foi possível atualizar o status. Tentando de novo em 5 segundos.
          {dados ? ' Exibindo a última informação recebida.' : ''}
        </Alerta>
      )}

      {hora && <p className="status-linha-hora">Atualizado às {hora} · a cada 5 s</p>}
    </div>
  )
}
