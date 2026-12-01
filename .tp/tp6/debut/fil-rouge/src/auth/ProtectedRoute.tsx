import type { ReactElement, ReactNode } from 'react'
import type { PermissionAction } from './permissions'

interface Props {
  element: ReactElement
  permissionAction: PermissionAction
}

// TODO TP6 étape 3 (voir ENONCE.md), avec useAuth(), useLocation() et usePermissions() :
// - session en cours de lecture (auth.isLoading) : un message d'attente
// - personne de connecté : <h1>Connexion requise</h1> + bouton « Se connecter » → auth.signinRedirect({ state: location.pathname })
// - connecté sans la permission : <h1>Accès refusé</h1>
// - sinon : element
export function ProtectedRoute({ element, permissionAction }: Props) {
  void permissionAction
  return element
}

/** TODO TP6 bonus 2 : n'afficher children que si l'utilisateur a la permission `action`, sinon `sinon` (ou rien). */
export function SiPermission({ action, children, sinon = null }: { action: PermissionAction; children: ReactNode; sinon?: ReactNode }) {
  void action
  void sinon
  return children
}
