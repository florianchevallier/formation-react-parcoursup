import { useState } from 'react'
import { useAuth } from 'react-oidc-context'
import source from '../demos/d52-jwt-anatomie.tsx?raw'
import DemoJwt, { decoder, EXEMPLE } from '../demos/d52-jwt-anatomie'
import { CodeSource, ligneDe } from './CodeSource'

type Partie = 'en-tête' | 'charge utile' | 'signature'

const COULEURS: Record<Partie, string> = { 'en-tête': '#c2474a', 'charge utile': '#4b5ea6', signature: '#3a8a5c' }

// Ce que dit chaque champ (jeton d'exemple et vrai jeton Keycloak)
const SENS: Record<string, string> = {
  alg: 'Algorithme de signature. RS256 : RSA avec SHA-256, une paire de clés (la privée reste chez Keycloak, la publique sert à vérifier).',
  typ: 'Type du jeton : « JWT » dans l’en-tête, « Bearer » dans la charge utile d’un jeton Keycloak.',
  kid: 'Identifiant de clé (key id) : dit au back quelle clé publique du realm utiliser pour vérifier la signature.',
  iss: 'Émetteur (issuer) : le realm Keycloak qui a signé. Le back refuse un jeton d’un autre émetteur.',
  azp: 'Partie autorisée (authorized party) : le client qui a demandé le jeton, ici le front fil-rouge.',
  preferred_username: 'Nom de connexion. Bon pour l’affichage ; le droit d’agir, c’est le back qui le décide.',
  realm_access: 'Les rôles du realm. C’est ce que lit la garde de route (D18), et surtout le back.',
  exp: 'Expiration, en secondes depuis le 1er janvier 1970. Passé cette date, le back refuse le jeton.',
  iat: 'Date d’émission (issued at).',
  auth_time: 'Date à laquelle l’utilisateur a tapé son mot de passe.',
  jti: 'Identifiant unique de ce jeton.',
  sub: 'Sujet : l’identifiant stable de l’utilisateur dans Keycloak.',
  aud: 'Destinataire (audience) : à qui le jeton est destiné.',
  sid: 'Identifiant de la session Keycloak.',
  scope: 'Les portées accordées : openid, profile, email…',
  resource_access: 'Rôles propres à un client (ici, le compte Keycloak).',
  'allowed-origins': 'Origines autorisées à appeler avec ce jeton (CORS).',
  acr: 'Niveau d’authentification (1 : mot de passe).',
  email_verified: 'Information de profil : courriel vérifié ou non.',
  name: 'Information de profil : nom complet.',
  given_name: 'Information de profil : prénom.',
  family_name: 'Information de profil : nom de famille.',
  email: 'Information de profil : courriel.',
}
const DATES = ['exp', 'iat', 'auth_time']

const dateLisible = (secondes: number) => new Date(secondes * 1000).toLocaleString('fr-FR')

interface Choix {
  partie: Partie
  champ?: string
}

export default function VisuJwt() {
  const auth = useAuth()
  const jeton = auth.user?.access_token ?? EXEMPLE
  const [entete, charge] = jeton.split('.')
  const contenus: Partial<Record<Partie, Record<string, unknown>>> = { 'en-tête': decoder(entete), 'charge utile': decoder(charge) }
  const [choix, setChoix] = useState<Choix | null>(null)

  const l = {
    coupe: ligneDe(source, "jeton.split('.')"),
    decode: ligneDe(source, 'const decoder'),
    exemple: ligneDe(source, 'export const EXEMPLE'),
  }
  // Ligne du champ dans le jeton d'exemple (le vrai jeton n'est pas dans le fichier)
  let ligneChamp = 0
  if (!auth.isAuthenticated && choix?.champ) {
    try {
      ligneChamp = ligneDe(source, `${choix.champ}:`, l.exemple - 1)
    } catch {
      ligneChamp = 0
    }
  }
  const valeur = choix?.champ ? contenus[choix.partie]?.[choix.champ] : undefined

  const reperes: Record<number, number> = choix
    ? choix.partie === 'signature'
      ? { [l.coupe]: 1 }
      : { [l.coupe]: 1, [l.decode]: 2, [l.decode + 1]: 2, ...(ligneChamp ? { [ligneChamp]: 3 } : {}) }
    : {}

  return (
    <div className="visu">
      <div>
        <h2 style={{ marginTop: 0 }}>Cliquez sur un champ</h2>
        <div className="carte">
          {(['en-tête', 'charge utile'] as const).map((partie) => (
            <p key={partie} style={{ margin: '0.3rem 0' }}>
              <strong style={{ color: COULEURS[partie] }}>{partie} :</strong>{' '}
              {Object.keys(contenus[partie] ?? {}).map((champ) => (
                <button
                  key={champ}
                  onClick={() => setChoix({ partie, champ })}
                  aria-pressed={choix?.champ === champ && choix.partie === partie}
                  style={{ margin: '0.15rem', borderColor: COULEURS[partie] }}
                >
                  {champ}
                </button>
              ))}
            </p>
          ))}
          <p style={{ margin: '0.3rem 0' }}>
            <strong style={{ color: COULEURS.signature }}>signature :</strong>{' '}
            <button onClick={() => setChoix({ partie: 'signature' })} aria-pressed={choix?.partie === 'signature'} style={{ borderColor: COULEURS.signature }}>
              signature
            </button>
          </p>
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!choix ? (
          <p className="consigne">Choisissez un champ : le code à droite montre comment la démo le lit, et l’étape 3 dit à quoi il sert.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>split('.') coupe le jeton en trois</strong> (ligne {l.coupe}) : en-tête, charge utile, signature. Vous regardez la partie{' '}
                <strong style={{ color: COULEURS[choix.partie] }}>{choix.partie}</strong>.
              </div>
            </li>
            {choix.partie === 'signature' ? (
              <li>
                <div>
                  <strong>La signature ne se décode pas en JSON.</strong> C’est le résultat d’un calcul RS256 fait par Keycloak avec sa clé privée, sur l’en-tête et la charge utile.
                  Le back la recalcule avec la clé publique (champ kid) : un seul caractère changé dans la charge utile, et la signature ne correspond plus.
                </div>
              </li>
            ) : (
              <>
                <li>
                  <div>
                    <strong>decoder</strong> (lignes {l.decode} et {l.decode + 1}) : base64url → texte → JSON. Aucune clé n’est nécessaire : n’importe qui peut lire cette partie.
                  </div>
                </li>
                <li>
                  <div>
                    <strong>{choix.champ}</strong>
                    {ligneChamp > 0 && ` (ligne ${ligneChamp} du jeton d’exemple)`} :
                    <code className="valeur">
                      {JSON.stringify(valeur)}
                      {choix.champ && DATES.includes(choix.champ) && typeof valeur === 'number' && ` → ${dateLisible(valeur)}`}
                    </code>
                    <p>
                      <small>{SENS[choix.champ ?? ''] ?? 'Champ ajouté par Keycloak.'}</small>
                    </p>
                  </div>
                </li>
              </>
            )}
          </ol>
        )}

        <DemoJwt />
      </div>

      <CodeSource source={source} reperes={reperes} />
    </div>
  )
}
