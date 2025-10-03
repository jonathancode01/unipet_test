import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'                     // estilos Tailwind
import TriageVeterinariaApp from './components/TriageVeterinariaApp' // componente principal

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TriageVeterinariaApp />
  </React.StrictMode>,
)
