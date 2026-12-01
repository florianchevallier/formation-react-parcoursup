import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// TODO TP3 : afficher le routeur (le `router` de router.tsx) avec <RouterProvider />, importé de 'react-router/dom',
// à la place de <App /> : c'est le routeur qui décidera quoi afficher selon l'URL.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
