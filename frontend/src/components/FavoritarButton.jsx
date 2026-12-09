import { useState } from 'react'
import { api } from '../services/api.js'
import Alerta from './Alerta.jsx'

// Botão "favoritar" da tela de busca. Envia POST /rotas-favoritas com { linhaId, paradaId }.
// Fica desabilitado até a linha e a parada serem escolhidas.
// Use key={`${linhaId}-${paradaId}`} no pai para o estado resetar quando a rota mudar.
export default function FavoritarButton({ linhaId, paradaId }) {
  const [salvando, setSalvando] = useState(false)
  const [favoritada, setFavoritada] = useState(false)
  const [erro, setErro] = useState(null)

  async function favoritar() {
    setSalvando(true)
    setErro(null)
    try {
      const r = await fetch(`${import.meta.env.VITE_API_URL ?? 'http://localhost:8080'}/rotas-favoritas`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  },
  body: JSON.stringify({ linhaId, paradaId }),
})
if (r.status === 409) { setFavoritada(true); return }
if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || 'Não foi possível favoritar a rota.')
setFavoritada(true)
      setFavoritada(true)
    } catch (e) {
      // 409 = rota já favoritada: trata como sucesso
      if (e.status === 409) setFavoritada(true)
      else setErro(e)
    } finally {
      setSalvando(false)
    }
  }

  const pronto = Boolean(linhaId && paradaId)

  return (
    <>
      <button
        type="button"
        className="btn-secundario"
        onClick={favoritar}
        disabled={!pronto || salvando || favoritada}
        aria-pressed={favoritada}
      >
        {favoritada ? '★ Favoritada' : salvando ? 'Salvando...' : '☆ Favoritar'}
      </button>
      {erro && <Alerta>{erro.message || 'Não foi possível favoritar a rota.'}</Alerta>}
    </>
  )
}
