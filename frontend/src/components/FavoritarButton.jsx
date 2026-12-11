import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import Alerta from './Alerta.jsx'

// Botão "favoritar" da tela de busca. Envia POST /rotas-favoritas com { linhaId, paradaId }.
// Fica desabilitado até a linha e a parada serem escolhidas.
// A key no pai mantém o estado separado para cada par linha/parada.
export default function FavoritarButton({ linhaId, paradaId }) {
  const [salvando, setSalvando] = useState(false)
  const [favoritada, setFavoritada] = useState(false)
  const [carregandoFavoritas, setCarregandoFavoritas] = useState(Boolean(linhaId && paradaId))
  const [erro, setErro] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true

    if (!linhaId || !paradaId) return undefined

    api
      .get('/rotas-favoritas')
      .then((lista) => {
        if (ativo) {
          setErro(null)
          setFavoritada(
            Array.isArray(lista) &&
              lista.some((favorita) =>
                Number(favorita.linhaId) === Number(linhaId) &&
                Number(favorita.paradaId) === Number(paradaId),
              ),
          )
        }
      })
      .catch((e) => {
        if (ativo) setErro(e)
      })
      .finally(() => {
        if (ativo) setCarregandoFavoritas(false)
      })

    return () => {
      ativo = false
    }
  }, [linhaId, paradaId, tentativa])

  async function favoritar() {
    setSalvando(true)
    setErro(null)
    try {
      await api.post('/rotas-favoritas', { body: { linhaId, paradaId } })
      setFavoritada(true)
    } catch (e) {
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
        disabled={!pronto || salvando || carregandoFavoritas || favoritada}
        aria-pressed={favoritada}
      >
        {carregandoFavoritas
          ? 'Verificando...'
          : favoritada
            ? '★ Favoritada'
            : salvando
              ? 'Salvando...'
              : '☆ Favoritar'}
      </button>
      {erro && (
        <Alerta>
          {erro.message || 'Não foi possível favoritar a rota.'}{' '}
          {pronto && (
            <button
              type="button"
              className="btn-secundario"
              onClick={() => {
                setErro(null)
                setCarregandoFavoritas(true)
                setTentativa((n) => n + 1)
              }}
            >
              Tentar novamente
            </button>
          )}
        </Alerta>
      )}
    </>
  )
}
