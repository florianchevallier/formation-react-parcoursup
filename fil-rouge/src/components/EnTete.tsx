import { useAuth } from 'react-oidc-context'
import { NavLink } from 'react-router'
import { useEnLigne } from '../hooks/useEnLigne'

export function EnTete() {
  const auth = useAuth()
  const enLigne = useEnLigne()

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
            <span>{auth.user?.profile.given_name}</span>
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
