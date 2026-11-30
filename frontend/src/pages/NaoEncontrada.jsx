import { Link } from 'react-router-dom'

export default function NaoEncontrada() {
  return (
    <section>
      <h1>Página não encontrada</h1>
      <p>O endereço não existe. <Link to="/">Voltar para a busca de horários</Link></p>
    </section>
  )
}
