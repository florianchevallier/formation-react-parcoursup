import { useEffect, useState } from 'react'
import { useAuth } from 'react-oidc-context'
import source from '../demos/d55-renouvellement.tsx?raw'
import DemoRenouvellement from '../demos/d55-renouvellement'
import { CodeSource, ligneDe } from './CodeSource'
import { useObserverDom } from './observer-dom'

// La vie d'un jeton sur le Keycloak de formation (accessTokenLifespan: 120 dans realm-formation.json)
const ETAPES = [
  {
    titre: 'Connexion : un jeton de 120 secondes',
    texte: 'Keycloak donne un jeton d’accès valable 120 s (volé, il ne sert que deux minutes), et un refresh_token : un jeton plus long qui ne sert qu’à redemander un jeton d’accès. Chaque seconde, setMaintenant redessine la démo, qui recalcule le reste à partir de expires_at.',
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
  // Le compte à rebours de la vraie démo, relu à chaque tic de son setInterval
  const [reste, setReste] = useState<string | null>(null)
  const refDemo = useObserverDom<HTMLDivElement>((racine) => setReste(racine.querySelector('strong')?.textContent ?? null))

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
    [ligneDe(source, 'setMaintenant(Date.now())'), ligneDe(source, 'const reste'), ligneDe(source, 'Le jeton expire dans')],
    [ligneDe(source, 'addAccessTokenExpiring')],
    [ligneDe(source, 'addUserLoaded')],
    [ligneDe(source, 'addSilentRenewError')],
  ]
  const ligneGarde = ligneDe(source, 'if (!auth.isAuthenticated)')
  const courante = etape ?? (auth.isAuthenticated ? 0 : null)
  const reperes = courante === null ? { [ligneGarde]: 1 } : Object.fromEntries(lignes[courante].map((n) => [n, courante + 1]))

  return (
    <div className="visu">
      <div>
        <div ref={refDemo}>
          <DemoRenouvellement />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!auth.isAuthenticated && (
          <p className="consigne">
            useAuth() n’a pas d’utilisateur : le rendu s’arrête ligne {ligneGarde}. Les deux useEffect tournent quand même (minuteur et abonnements). Cliquez sur une étape.
          </p>
        )}
        {auth.isAuthenticated && etape === null && reste && (
          <p className="consigne">
            setMaintenant(Date.now()) (ligne {lignes[0][0]}) : React redessine, reste = expires_at − maintenant (ligne {lignes[0][1]}) → {reste}.
          </p>
        )}
        <ol className="etapes" aria-live="polite">
          {ETAPES.map((e, i) => (
            <li key={e.titre} style={{ outline: courante === i ? '2px solid var(--jaune)' : undefined }}>
              <div>
                <button onClick={() => setEtape(i)} style={{ all: 'unset', cursor: 'pointer', fontWeight: 700 }}>
                  {e.titre}
                </button>
                <p>
                  <small>
                    {e.texte} (ligne {lignes[i].join(', ')})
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
