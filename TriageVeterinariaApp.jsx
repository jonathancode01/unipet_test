import React, { useState } from 'react'

function TriageVeterinariaApp() {
  const [name, setName] = useState('')
  const [symptoms, setSymptoms] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    alert(`Triagem de ${name} registrada!\nSintomas: ${symptoms}`)
    setName('')
    setSymptoms('')
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold mb-4">Triagem Veterinária</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Nome do animal</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Sintomas</label>
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          Registrar Triagem
        </button>
      </form>
    </div>
  )
}

export default TriageVeterinariaApp
