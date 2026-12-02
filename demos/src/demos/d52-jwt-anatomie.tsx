import { useAuth } from 'react-oidc-context'

export const titre = 'D52 · Anatomie d’un JWT'
export const objectif = 'Comprendre qu’un JWT est encodé, pas chiffré : n’importe qui en lit la charge utile, donc jamais de secret dedans, et seul le back vérifie la signature.'

const b64url = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
export const decoder = (partie: string) =>
  JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(partie.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))))

// Jeton d'exemple (non signé) quand on n'est pas connecté à Keycloak
export const EXEMPLE = `${b64url({ alg: 'RS256', typ: 'JWT', kid: 'cle-du-realm' })}.${b64url({
  iss: 'http://localhost:8080/realms/formation',
  azp: 'fil-rouge',
  preferred_username: 'gestionnaire',
  realm_access: { roles: ['gestionnaire'] },
  exp: 1956528000, // 1er janvier 2032
})}.signature-calculee-par-keycloak`

const couleurs = ['#c2474a', '#4b5ea6', '#3a8a5c']

export default function DemoJwt() {
  const auth = useAuth()
  const jeton = auth.user?.access_token ?? EXEMPLE
  const [entete, charge, signature] = jeton.split('.')

  return (
    <div className="carte">
      <p>{auth.isAuthenticated ? 'Votre jeton d’accès Keycloak' : 'Jeton d’exemple (connectez-vous avec D17 pour voir le vrai)'}</p>
      <p style={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
        {[entete, charge, signature].map((p, i) => (
          <span key={i} style={{ color: couleurs[i] }}>
            {p}
            {i < 2 && '.'}
          </span>
        ))}
      </p>
      <h3 style={{ color: couleurs[0] }}>En-tête (base64url → JSON)</h3>
      <pre>{JSON.stringify(decoder(entete), null, 2)}</pre>
      <h3 style={{ color: couleurs[1] }}>Charge utile : lisible par tous, donc jamais de secret dedans</h3>
      <pre>{JSON.stringify(decoder(charge), null, 2)}</pre>
      <h3 style={{ color: couleurs[2] }}>Signature : seul le back la vérifie, avec la clé publique du realm</h3>
    </div>
  )
}
