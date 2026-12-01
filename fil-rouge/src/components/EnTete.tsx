import { useAuth } from 'react-oidc-context'
import { NavLink } from 'react-router'
import { usePermissions } from '../auth/permissions'
import { useEnLigne } from '../hooks/useEnLigne'

export function EnTete() {
  const auth = useAuth()
  const { roles } = usePermissions()
  const enLigne = useEnLigne()

  // Le jeton contient aussi des rôles techniques de Keycloak (offline_access…) : on n'affiche que les rôles métier
  const rolesMetier = roles.filter((role) => role === 'lecteur' || role === 'gestionnaire')
  let rolesAffiches = rolesMetier.join(', ')
  if (rolesMetier.length === 0) rolesAffiches = 'aucun rôle'

  // void : on lance la redirection vers Keycloak sans attendre, la page va de toute façon changer
  function seConnecter() {
    void auth.signinRedirect()
  }
  function seDeconnecter() {
    void auth.signoutRedirect()
  }

  return (
    <header>
      <nav aria-label="Navigation principale">
        <NavLink to="/" end>
          Accueil
        </NavLink>
        <NavLink to="/formations">Formations</NavLink>
      </nav>
      {!enLigne && <p role="status">Hors ligne : les modifications ne seront pas enregistrées.</p>}
      <div>
        {auth.isAuthenticated ? (
          <>
            <span>
              {auth.user?.profile.preferred_username} ({rolesAffiches})
            </span>
            <button type="button" onClick={seDeconnecter}>
              Se déconnecter
            </button>
          </>
        ) : (
          <button type="button" onClick={seConnecter}>
            Se connecter
          </button>
        )}
      </div>
    </header>
  )
}
