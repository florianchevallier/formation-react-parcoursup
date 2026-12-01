import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import type { User } from 'oidc-client-ts'
import { AuthProvider } from 'react-oidc-context'
import { RouterProvider } from 'react-router/dom'
import { ApiProvider } from './api/ApiContext'
import { oidcConfig } from './auth/oidcConfig'
import './index.css'
import { router } from './router'

async function demarrerApiSimulee() {
  // Pas de back en formation : MSW intercepte les appels /kinto/... dans le navigateur.
  const { setupWorker } = await import('msw/browser')
  const { handlers } = await import('../../mock-api/handlers')
  await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true })
}

// Retour de Keycloak : on nettoie ?code=…&state=… de l'URL et on revient sur la page demandée.
// Cette page voyage dans le `state` de la connexion (voir ProtectedRoute).
function revenirSurLaPageDemandee(user: User | undefined) {
  let cible = '/'
  if (typeof user?.state === 'string') cible = user.state
  void router.navigate(cible, { replace: true })
}

await demarrerApiSimulee()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider {...oidcConfig} onSigninCallback={revenirSurLaPageDemandee}>
      <ApiProvider>
        <Suspense fallback={<p>Chargement…</p>}>
          <RouterProvider router={router} />
        </Suspense>
      </ApiProvider>
    </AuthProvider>
  </StrictMode>,
)
