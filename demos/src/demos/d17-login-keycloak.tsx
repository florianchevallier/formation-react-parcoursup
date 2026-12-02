import { useAuth } from 'react-oidc-context'

export const titre = 'D17 · Connexion Keycloak (OIDC + PKCE)'
export const objectif = 'Comprendre que l’appli ne voit jamais le mot de passe : elle reçoit un jeton de Keycloak, que les composants lisent par useAuth().'

// Lecture du JWT pour l'affichage uniquement : c'est le back qui vérifie la signature
function lireJwt(jeton: string) {
  const base64 = jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))))
}

export default function DemoLogin() {
  const auth = useAuth() // fourni par <AuthProvider> dans main.tsx

  if (auth.isLoading) return <p>Vérification de la session…</p>
  if (auth.error) return <p className="erreur">Erreur OIDC : {auth.error.message} (Keycloak lancé ? cd keycloak && docker compose up) <button onClick={() => void auth.signinRedirect({ state: window.location.hash })}>Réessayer</button></p>

  if (!auth.isAuthenticated) {
    return (
      <div className="carte">
        <p>Non connecté. Comptes : lecteur / lecteur, gestionnaire / gestionnaire.</p>
        {/* state : où revenir après Keycloak (relu dans onSigninCallback) */}
        <button onClick={() => void auth.signinRedirect({ state: window.location.hash })}>Se connecter</button>
      </div>
    )
  }

  const charge = lireJwt(auth.user!.access_token)
  return (
    <div className="carte">
      <p>
        Bonjour {auth.user!.profile.given_name} ({auth.user!.profile.preferred_username})
      </p>
      <p>Rôles : {(charge.realm_access?.roles ?? []).join(', ')}</p>
      <p>Jeton valable jusqu’à {new Date(charge.exp * 1000).toLocaleTimeString('fr-FR')} (renouvelé automatiquement avant expiration)</p>
      <button onClick={() => void auth.signinSilent()}>Renouveler maintenant</button>{' '}
      <button onClick={() => void auth.signoutRedirect({ post_logout_redirect_uri: `${window.location.origin}/${window.location.hash}` })}>Se déconnecter</button>
      <details>
        <summary>Contenu du jeton d’accès</summary>
        <pre>{JSON.stringify(charge, null, 2)}</pre>
      </details>
    </div>
  )
}
