import { NavLink } from 'react-router'
import { useEnLigne } from '../hooks/useEnLigne'

export function EnTete() {
  const enLigne = useEnLigne()
  // TODO TP6 étape 2 : lire la session avec useAuth() (react-oidc-context) et les rôles avec usePermissions() (../auth/permissions)

  return (
    <header>
      <nav aria-label="Navigation principale">
        <NavLink to="/" end>
          Accueil
        </NavLink>
        <NavLink to="/formations">Formations</NavLink>
      </nav>
      {!enLigne && <p role="status">Hors ligne : les modifications ne seront pas enregistrées.</p>}
      {/* TODO TP6 étape 2 (voir ENONCE.md) :
          - personne de connecté : un bouton « Se connecter » qui appelle auth.signinRedirect()
          - connecté : « nom (rôles) », puis un bouton « Se déconnecter » qui appelle auth.signoutRedirect() */}
    </header>
  )
}
