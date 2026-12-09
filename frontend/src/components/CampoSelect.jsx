import '../styles/formularios.css'
import '../styles/busca.css'

// Lista de seleção (<select>) com rótulo, ajuda e mensagem de erro (acessível).
// As <option> entram como children.
export default function CampoSelect({ id, label, erro, ajuda, children, ...props }) {
  const erroId = `${id}-erro`
  const ajudaId = `${id}-ajuda`
  const descricao = [erro ? erroId : null, ajuda ? ajudaId : null].filter(Boolean).join(' ')
  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        name={id}
        aria-invalid={erro ? 'true' : 'false'}
        aria-describedby={descricao || undefined}
        {...props}
      >
        {children}
      </select>
      {ajuda && <p id={ajudaId} className="campo-ajuda">{ajuda}</p>}
      {erro && <p id={erroId} className="campo-erro">{erro}</p>}
    </div>
  )
}
