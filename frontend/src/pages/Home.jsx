import { useState } from 'react'
import BuscaHorarios from '../components/BuscaHorarios.jsx'
import ResultadoHorarios from '../components/ResultadoHorarios.jsx'
import StatusLinha from '../components/StatusLinha.jsx'
export default function Home() {
  // Parâmetros da última busca. Cada clique em "Buscar horários" cria um objeto novo,
  // então repetir a mesma busca consulta a API de novo.
  const [consulta, setConsulta] = useState(null)

  return (
    <section>
      <h1>Buscar horários</h1>
      <p className="aviso">Escolha a linha e a parada para consultar os horários.</p>

      <BuscaHorarios onBuscar={setConsulta} />
      {consulta && <StatusLinha linhaId={consulta.linhaId}/>}
      {consulta && <ResultadoHorarios consulta={consulta} />}
    </section>
  )
}
