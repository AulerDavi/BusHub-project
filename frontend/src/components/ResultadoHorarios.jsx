import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import Alerta from './Alerta.jsx'
import { TIPOS_DIA, nomeTipoDia } from '../utils/tiposDia.js'
import '../styles/busca.css'
import '../styles/resultado.css'

// Agrupa os horários por tipo de dia, na ordem: dia útil, sábado, domingo, feriado
function agrupar(horarios) {
  const mapa = new Map()
  horarios.forEach((h) => {
    if (!mapa.has(h.tipoDia)) mapa.set(h.tipoDia, [])
    mapa.get(h.tipoDia).push(h)
  })
  const ordem = TIPOS_DIA.map((t) => t.valor)
  const extras = [...mapa.keys()].filter((k) => !ordem.includes(k))
  return [...ordem, ...extras].filter((k) => mapa.has(k)).map((k) => ({ tipoDia: k, itens: mapa.get(k) }))
}

// Mostra o resultado de GET /horarios para a busca atual.
// "consulta" é { linhaId, paradaId, tipoDia, adaptado }; um objeto novo a cada clique em Buscar.
export default function ResultadoHorarios({ consulta }) {
  const [dados, setDados] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true // ignora respostas de buscas antigas
    setCarregando(true)
    setErro(null)
    setDados(null)
    api
      .get('/horarios', {
        params: {
          linhaId: consulta.linhaId,
          paradaId: consulta.paradaId,
          tipoDia: consulta.tipoDia,
          adaptado: consulta.adaptado,
        },
      })
      .then((resposta) => {
        if (ativo) setDados(resposta)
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
  }, [consulta, tentativa])

  if (carregando) {
    return (
      <div className="resultado-estado" role="status">
        <p className="aviso">Carregando horários...</p>
      </div>
    )
  }

  if (erro) {
    return (
      <div className="resultado-estado">
        <Alerta>
          {erro.message}{' '}
          <button type="button" className="btn-secundario" onClick={() => setTentativa((n) => n + 1)}>
            Tentar de novo
          </button>
        </Alerta>
      </div>
    )
  }

  const horarios = Array.isArray(dados?.horarios) ? dados.horarios : []
  const filtros = [
    consulta.tipoDia ? nomeTipoDia(consulta.tipoDia) : 'Todos os dias',
    consulta.adaptado ? 'Somente adaptados' : null,
  ].filter(Boolean).join(' · ')

  return (
    <section className="resultado" aria-live="polite" aria-label="Horários encontrados">
      <header className="resultado-cabecalho">
        <h2>Linha {dados?.linhaId} - {dados?.linhaNome}</h2>
        {dados?.linhaSentido && <p>Sentido: <strong>{dados.linhaSentido}</strong></p>}
        <p>Parada: <strong>{dados?.paradaNome}</strong></p>
        <p>{filtros} · {horarios.length === 1 ? '1 horário' : `${horarios.length} horários`}</p>
      </header>

      {horarios.length === 0 ? (
        <Alerta tipo="info">
          {consulta.tipoDia || consulta.adaptado
            ? 'Nenhum horário encontrado com esses filtros. Tente outro tipo de dia ou desmarque "Somente horários adaptados".'
            : 'Esta linha ainda não tem horários cadastrados para essa parada.'}
        </Alerta>
      ) : (
        agrupar(horarios).map((grupo) => (
          <div className="grupo-horarios" key={grupo.tipoDia}>
            <h3>
              {nomeTipoDia(grupo.tipoDia)}{' '}
              <span>({grupo.itens.length === 1 ? '1 horário' : `${grupo.itens.length} horários`})</span>
            </h3>
            <ul className="lista-horarios">
              {grupo.itens.map((h) => (
                <li className="horario" key={h.id}>
                  <time dateTime={h.horaPartida}>{h.horaPartida}</time>
                  {h.adaptadoDeficiente && <span className="selo-adaptado">Adaptado</span>}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  )
}
