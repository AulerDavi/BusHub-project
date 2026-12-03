import '../styles/formularios.css'

export default function Campo({ id, label, erro, ...props }) {
  const erroId = `${id}-erro`
  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        aria-invalid={erro ? 'true' : 'false'}
        aria-describedby={erro ? erroId : undefined}
        {...props}
      />
      {erro && <p id={erroId} className="campo-erro">{erro}</p>}
    </div>
  )
}
