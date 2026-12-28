import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { iniciarGuardia } from './services/guardia'
import { activarFuentes } from './utils/fuentes'
import { IS_EMBEDDED } from './utils/embed'

if (IS_EMBEDDED) document.documentElement.classList.add('is-embedded')
iniciarGuardia()
activarFuentes()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
