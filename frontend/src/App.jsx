/*Frontend (React.js)*/

/* Exemplo simples de formulário (App.jsx):*/

import { useState } from "react";
import axios from "axios";

export default function App() {
  const [dados, setDados] = useState({
    febre: 0,
    apatia: 0,
    vomito: 0,
    dificuldade_respirar: 0,
    temperatura: 38.5,
    freq_cardiaca: 100,
    especie: "cão",
  });
  const [prioridade, setPrioridade] = useState("");

  const enviar = async () => {
    const res = await axios.post("http://localhost:3000/triagem", dados);
    setPrioridade(res.data.prioridade);
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Triagem Veterinária</h1>
      <button onClick={enviar} className="p-2 bg-blue-500 text-white rounded-lg mt-4">
        Enviar Triagem
      </button>
      {prioridade && (
        <p className="mt-4 text-lg">Prioridade: {prioridade}</p>
      )}
    </div>
  );
}
