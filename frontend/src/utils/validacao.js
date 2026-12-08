export function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function listarDetalhes(detalhes) {
  if (!detalhes) return []
  if (Array.isArray(detalhes)) return detalhes.map(String)
  if (typeof detalhes === 'object') return Object.values(detalhes).map(String)
  return [String(detalhes)]
}
