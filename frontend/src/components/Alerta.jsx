import '../styles/formularios.css'

export default function Alerta({ tipo = 'erro', detalhes = [], children }) {
  return (
    <div className={`alerta alerta-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <p>{children}</p>
      {detalhes.length > 0 && (
        <ul>
          {detalhes.map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      )}
    </div>
  )
}
