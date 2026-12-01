import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// Point d'entrée : React prend la main sur la <div id="root"> de index.html et y affiche <App />.
// Le « ! » dit à TypeScript : « cet élément existe, je le garantis » (il est dans index.html).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
