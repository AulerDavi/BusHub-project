// src/pages/Favoritas.jsx
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

function authHeaders() {
  return { Authorization: `Bearer ${localStorage.getItem("token")}` };
}

export default function Favoritas() {
  const [favoritas, setFavoritas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    fetch(`${API}/rotas-favoritas`, { headers: authHeaders() })
      .then((r) => {
        if (!r.ok) throw new Error("Falha ao carregar favoritas");
        return r.json();
      })
      .then(setFavoritas)
      .catch((e) => setErro(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function remover(id) {
    const r = await fetch(`${API}/rotas-favoritas/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (r.status === 204) {
      setFavoritas((lista) => lista.filter((f) => f.id !== id));
    } else {
      setErro("Não foi possível remover a rota.");
    }
  }

  if (loading) return <p>Carregando...</p>;

  return (
    <div>
      <h1>Rotas favoritas</h1>
      {erro && <p role="alert">{erro}</p>}
      {favoritas.length === 0 ? (
        <p>Você ainda não favoritou nenhuma rota.</p>
      ) : (
        <ul>
          {favoritas.map((f) => (
            <li key={f.id}>
              {f.origem} → {f.destino}
              <button onClick={() => remover(f.id)}>Remover</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
