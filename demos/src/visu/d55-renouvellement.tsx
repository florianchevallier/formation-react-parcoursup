import { useEffect, useState } from 'react'
import { useAuth } from 'react-oidc-context'
import source from '../demos/d55-renouvellement.tsx?raw'
import DemoRenouvellement from '../demos/d55-renouvellement'
import { CodeSource, ligneDe } from './CodeSource'

// La vie d'un jeton sur le Keycloak de formation (accessTokenLifespan: 120 dans realm-formation.json)
const ETAPES = [
  {
    titre: 'Connexion : un jeton de 120 secondes',
    texte: 'Keycloak donne un jeton d’accès valable 120 s, et un refresh_token : un jeton plus long qui ne sert qu’à redemander un jeton d’accès. Le compte à rebours de la démo lit expires_at.',
  },
  {
    titre: '60 s avant la fin : « bientôt expiré »',
    texte: 'oidc-client-ts surveille l’heure d’expiration. À 60 s de la fin (sa valeur par défaut), il émet l’événement accessTokenExpiring. La démo l’écoute pour l’écrire dans le journal.',
  },
  {
    titre: 'Renouvellement silencieux',
    texte: 'automaticSilentRenew est activé par défaut : la bibliothèque envoie le refresh_token à Keycloak (POST /token, grant_type=refresh_token), sans quitter la page ni redemander le mot de passe. Le nouveau jeton arrive : événement userLoaded.',
  },
  {
    titre: 'En cas d’échec',
    texte: 'Keycloak arrêté, session fermée : l’événement silentRenewError. Le jeton finit par expirer et l’utilisateur doit se reconnecter.',
  },
]

export default function VisuRenouvellement() {
  const auth = useAuth()
  const [etape, setEtape] = useState<number | null>(null)

  // Connecté : les vrais événements choisissent l'étape affichée
  useEffect(() => {
    const desabonnements = [
      auth.events.addAccessTokenExpiring(() => setEtape(1)),
      auth.events.addUserLoaded(() => setEtape(2)),
      auth.events.addSilentRenewError(() => setEtape(3)),
    ]
    return () => desabonnements.forEach((d) => d())
  }, [auth.events])

  const lignes = [
    [ligneDe(source, 'const reste'), ligneDe(source, 'Le jeton expire dans')],
    [ligneDe(source, 'addAccessTokenExpiring')],
    [ligneDe(source, 'addUserLoaded')],
    [ligneDe(source, 'addSilentRenewError')],
  ]
  const courante = etape ?? (auth.isAuthenticated ? 0 : null)
  const reperes = courante === null ? {} : Object.fromEntries(lignes[courante].map((n) => [n, courante + 1]))

  return (
    <div className="visu">
      <div>
        <DemoRenouvellement />

        <h2>{auth.isAuthenticated ? 'Ce qui vient de se passer' : 'Ce qui se passe une fois connecté'}</h2>
        <p className="consigne">
          {auth.isAuthenticated
            ? 'Les étapes s’allument quand les vrais événements arrivent (le premier vers 60 s après la connexion). Cliquez sur une étape pour voir sa ligne.'
            : 'Sans connexion, cliquez sur une étape pour voir la ligne de code qui y répond. Pourquoi un jeton si court ? Volé, il ne sert que deux minutes.'}
        </p>
        <ol className="etapes" aria-live="polite">
          {ETAPES.map((e, i) => (
            <li key={e.titre} style={{ outline: courante === i ? '2px solid var(--jaune)' : undefined }}>
              <div>
                <button onClick={() => setEtape(i)} style={{ all: 'unset', cursor: 'pointer', fontWeight: 700 }}>
                  {e.titre}
                </button>
                <p>
                  <small>
                    {e.texte} (ligne {lignes[i].join(' et ')})
                  </small>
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
