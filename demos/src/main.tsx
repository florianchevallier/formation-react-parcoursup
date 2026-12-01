import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from 'react-oidc-context'
import { Coquille } from './Coquille'
import './style.css'

const { setupWorker } = await import('msw/browser')
const { handlers } = await import('../../mock-api/handlers')
await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* AuthProvider au niveau de l'appli : le retour de Keycloak (?code=…) doit être traité quelle que soit la démo affichée */}
    <AuthProvider
      authority="http://localhost:8080/realms/formation"
      client_id="fil-rouge"
      redirect_uri={`${window.location.origin}/`}
      post_logout_redirect_uri={`${window.location.origin}/`}
      onSigninCallback={(user) => {
        window.history.replaceState({}, '', `/${typeof user?.state === 'string' ? user.state : ''}`)
        // replaceState ne déclenche pas hashchange : on le signale pour que la Coquille affiche la démo de départ
        window.dispatchEvent(new HashChangeEvent('hashchange'))
      }}
    >
      <Coquille />
    </AuthProvider>
  </StrictMode>,
)
