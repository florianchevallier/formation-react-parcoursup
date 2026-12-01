import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { ApiProvider } from './api/ApiContext'
import './index.css'
import { router } from './router'

async function demarrerApiSimulee() {
  // Pas de back en formation : MSW intercepte les appels /kinto/... dans le navigateur.
  const { setupWorker } = await import('msw/browser')
  const { handlers } = await import('../../mock-api/handlers')
  await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true })
}

await demarrerApiSimulee()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ApiProvider>
      <Suspense fallback={<p>Chargement…</p>}>
        <RouterProvider router={router} />
      </Suspense>
    </ApiProvider>
  </StrictMode>,
)
