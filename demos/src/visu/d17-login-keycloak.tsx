import { useState, type MouseEvent, type ReactNode } from 'react'
import { useAuth } from 'react-oidc-context'
import source from '../demos/d17-login-keycloak.tsx?raw'
import DemoLogin from '../demos/d17-login-keycloak'
import { CodeSource, ligneDe } from './CodeSource'

type Etat = 'chargement' | 'erreur' | 'deconnecte' | 'connecte'
const GESTES = ['Se connecter', 'Réessayer', 'Renouveler maintenant', 'Se déconnecter', 'Contenu du jeton d’accès'] as const
type Geste = (typeof GESTES)[number]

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

interface Etape {
  ligne: number
  texte: ReactNode
}

export default function VisuLogin() {
  const auth = useAuth()
  const [geste, setGeste] = useState<Geste | null>(null)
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
    renouveler: ligneDe(source, 'auth.signinSilent()'),
    deconnexion: ligneDe(source, 'auth.signoutRedirect('),
    details: ligneDe(source, '<details>'),
    contenu: ligneDe(source, 'JSON.stringify(charge'),
  }

  // Les clics de la vraie démo, suivis de l'extérieur : le bouton est retrouvé par son texte
  function noterClic(e: MouseEvent<HTMLDivElement>) {
    const texte = (e.target as HTMLElement).closest('button, summary')?.textContent?.trim()
    const trouve = GESTES.find((g) => g === texte)
    if (trouve) setGeste(trouve)
  }

  // Ce que le code a fait depuis le dernier clic, dans l'ordre d'exécution
  const etapes: Etape[] = []
  if (geste === 'Se connecter' || geste === 'Réessayer') {
    etapes.push(
      {
        ligne: geste === 'Se connecter' ? l.connexion : l.erreur,
        texte: (
          <>
            <strong>Le clic sur « {geste} » appelle auth.signinRedirect</strong> avec <code>{`{ state: '${window.location.hash}' }`}</code> : l’ancre où revenir après Keycloak.
          </>
        ),
      },
      {
        ligne: l.chargement,
        texte: (
          <>
            <strong>react-oidc-context passe isLoading à true</strong> : le rendu s’arrête ligne {l.chargement}. oidc-client-ts demande à Keycloak sa configuration (GET
            …/realms/formation/.well-known/openid-configuration) pour trouver l’adresse de sa page de connexion.
          </>
        ),
      },
    )
    if (etat === 'erreur')
      etapes.push({
        ligne: l.erreur,
        texte: (
          <>
            <strong>La requête échoue</strong> : isLoading repasse à false et auth.error est rempli. Le rendu suivant s’arrête au if de la ligne {l.erreur}.
            <code className="valeur">auth.error.message = '{auth.error?.message}'</code>
          </>
        ),
      })
  } else if (geste === 'Renouveler maintenant') {
    etapes.push(
      {
        ligne: l.renouveler,
        texte: (
          <>
            <strong>Le clic appelle auth.signinSilent()</strong> : un nouveau jeton, sans quitter la page ni retaper le mot de passe (POST /token avec le refresh_token).
          </>
        ),
      },
      {
        ligne: l.chargement,
        texte: (
          <>
            <strong>isLoading passe à true</strong> le temps de la requête : le rendu s’arrête ligne {l.chargement}.
          </>
        ),
      },
    )
    if (etat === 'connecte')
      etapes.push({
        ligne: l.expiration,
        texte: (
          <>
            <strong>Le nouveau jeton arrive</strong> : useAuth() renvoie un autre user, lireJwt (ligne {l.lecture}) relit sa charge utile et l’heure d’expiration recule.
          </>
        ),
      })
  } else if (geste === 'Se déconnecter') {
    etapes.push({
      ligne: l.deconnexion,
      texte: (
        <>
          <strong>Le clic appelle auth.signoutRedirect</strong> : le navigateur part chez Keycloak fermer la session, puis revient sur post_logout_redirect_uri, avec l’ancre de la
          démo.
        </>
      ),
    })
  } else if (geste === 'Contenu du jeton d’accès') {
    etapes.push({
      ligne: l.details,
      texte: (
        <>
          <strong>Le navigateur ouvre ou ferme &lt;details&gt;</strong> tout seul : aucun code React ne tourne. Le JSON était déjà rendu, caché, par JSON.stringify(charge) (ligne{' '}
          {l.contenu}).
        </>
      ),
    })
  }

  // Sans clic : les lignes de l'état actuel
  const reperesEtat: Record<number, number> = {
    chargement: { [l.chargement]: retourEnCours ? 3 : 1 },
    erreur: { [l.erreur]: 1 },
    deconnecte: { [l.connexion]: 1 },
    connecte: { [l.lecture]: 4, [l.nom]: 4, [l.roles]: 4, [l.expiration]: 4 },
  }[etat]
  // Une ligne garde son premier numéro (Réessayer : la même ligne porte le clic et l'erreur)
  const reperesGeste: Record<number, number> = {}
  etapes.forEach((e, i) => (reperesGeste[e.ligne] ??= i + 1))

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noterClic}>
          <DemoLogin />
        </div>

        {etapes.length > 0 ? (
          <>
            <h2>Ce qui vient de se passer</h2>
            <ol className="etapes" aria-live="polite">
              {etapes.map((e, i) => (
                <li key={i}>
                  <div>{e.texte}</div>
                </li>
              ))}
            </ol>
          </>
        ) : etat === 'erreur' ? (
          <p className="consigne">useAuth() renvoie une erreur (ligne {l.erreur}) : le plus souvent, Keycloak n’est pas lancé. « Réessayer » relance l’étape 1.</p>
        ) : (
          etat === 'deconnecte' && <p className="consigne">Cliquez sur « Se connecter ».</p>
        )}

        <h2>{etat === 'connecte' ? 'Le login en quatre étapes' : 'Ce qui se passe quand on se connecte'}</h2>
        <ol className="etapes">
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

      <CodeSource source={source} debut={ligneDe(source, 'export default')} reperes={etapes.length > 0 ? reperesGeste : reperesEtat} />
    </div>
  )
}
