import type { ReactElement, ReactNode } from 'react'
import { useAuth } from 'react-oidc-context'
import { useLocation } from 'react-router'
import { usePermissions, type PermissionAction } from './permissions'

interface Props {
  element: ReactElement
  permissionAction: PermissionAction
}

// Garde côté interface uniquement : c'est le back qui refuse vraiment (401/403).
export function ProtectedRoute({ element, permissionAction }: Props) {
  const auth = useAuth()
  const location = useLocation()
  const { peut } = usePermissions()

  // On garde la page demandée dans le `state` : Keycloak le renvoie au retour, main.tsx y revient
  function seConnecter() {
    void auth.signinRedirect({ state: location.pathname })
  }

  if (auth.isLoading) return <p>Vérification de la session…</p>

  if (!auth.isAuthenticated) {
    return (
      <section>
        <h1>Connexion requise</h1>
        <button type="button" onClick={seConnecter}>
          Se connecter
        </button>
      </section>
    )
  }

  if (!peut(permissionAction)) {
    return (
      <section>
        <h1>Accès refusé</h1>
        <p>Votre rôle ne permet pas cette action.</p>
      </section>
    )
  }

  return element
}

interface PropsSiPermission {
  action: PermissionAction
  children: ReactNode
  sinon?: ReactNode
}

/** Bonus 2 : n'affiche ses enfants que si l'utilisateur a la permission (sinon `sinon`, ou rien). */
export function SiPermission({ action, children, sinon }: PropsSiPermission) {
  const { peut } = usePermissions()
  if (!peut(action)) return sinon
  return children
}
