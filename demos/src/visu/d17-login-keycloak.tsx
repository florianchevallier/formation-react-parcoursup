import { useAuth } from 'react-oidc-context'
import source from '../demos/d17-login-keycloak.tsx?raw'
import DemoLogin from '../demos/d17-login-keycloak'
import { CodeSource, ligneDe } from './CodeSource'

type Etat = 'chargement' | 'erreur' | 'deconnecte' | 'connecte'

// Les quatre étapes du login OIDC : 1 et 4 sont dans ce fichier, 2 et 3 dans Keycloak et dans <AuthProvider> (main.tsx)
const ETAPES = [
  {
    titre: 'Redirection vers Keycloak',
    texte: 'Le clic sur « Se connecter » appelle signinRedirect. Le navigateur quitte l’appli pour la page de Keycloak, avec dans l’adresse le client_id, l’empreinte d’un secret (code_challenge) et un state.',
  },
  {
    titre: 'Retour avec ?code=',
    texte: 'Après le mot de passe, tapé chez Keycloak et jamais chez nous, Keycloak renvoie le navigateur vers l’appli. L’adresse contient ?code=…&state=… : un code à usage unique, pas encore le jeton.',
  },
  {
    titre: 'Échange du code contre le jeton',
    texte: '<AuthProvider> (main.tsx) envoie à Keycloak le code et le secret (POST /token). Il reçoit les jetons, puis onSigninCallback efface le code de l’adresse et remet l’ancre #d17-login-keycloak.',
  },
  {
    titre: 'L’utilisateur est connu',
    texte: 'useAuth() renvoie maintenant user. La démo lit le jeton d’accès avec lireJwt et affiche le nom, les rôles et l’heure d’expiration.',
  },
]

export default function VisuLogin() {
  const auth = useAuth()
  const etat: Etat = auth.isLoading ? 'chargement' : auth.error ? 'erreur' : auth.isAuthenticated ? 'connecte' : 'deconnecte'
  // Pendant le retour de Keycloak, l'adresse porte encore ?code=
  const retourEnCours = etat === 'chargement' && new URLSearchParams(window.location.search).has('code')
  const faites = etat === 'connecte' ? 4 : retourEnCours ? 2 : 0

  const l = {
    chargement: ligneDe(source, 'if (auth.isLoading)'),
    erreur: ligneDe(source, 'if (auth.error)'),
    connexion: ligneDe(source, 'Se connecter</button>'),
    lecture: ligneDe(source, 'lireJwt(auth.user'),
    nom: ligneDe(source, 'Bonjour'),
    roles: ligneDe(source, 'Rôles :'),
    expiration: ligneDe(source, 'Jeton valable'),
  }
  const reperes: Record<number, number> = {
    chargement: { [l.chargement]: retourEnCours ? 3 : 1 },
    erreur: { [l.erreur]: 1 },
    deconnecte: { [l.connexion]: 1 },
    connecte: { [l.connexion]: 1, [l.lecture]: 4, [l.nom]: 4, [l.roles]: 4, [l.expiration]: 4 },
  }[etat]

  return (
    <div className="visu">
      <div>
        <DemoLogin />

        <h2>{etat === 'connecte' ? 'Ce qui vient de se passer' : 'Ce qui se passe quand on se connecte'}</h2>
        {etat === 'erreur' && (
          <p className="consigne">
            useAuth() renvoie une erreur (ligne {l.erreur}) : le plus souvent, Keycloak n’est pas lancé. Le bouton « Réessayer » relance l’étape 1.
          </p>
        )}
        {etat === 'deconnecte' && <p className="consigne">Personne n’est connecté : useAuth() n’a pas d’utilisateur. Cliquez sur « Se connecter » (ligne {l.connexion}).</p>}
        <ol className="etapes" aria-live="polite">
          {ETAPES.map((e, i) => (
            <li key={e.titre} style={{ opacity: etat === 'connecte' || i < faites + 1 ? 1 : 0.55 }}>
              <div>
                <strong>{e.titre}</strong>
                {i < faites && ' (fait)'}
                {retourEnCours && i === 2 && ' (en cours)'}
                <p>
                  <small>{e.texte}</small>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'export default')} reperes={reperes} />
    </div>
  )
}
