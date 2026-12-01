import { useEffect, useState } from 'react'
import { useAuth } from 'react-oidc-context'

export const titre = 'D55 · Renouvellement silencieux (Keycloak requis)'
export const objectif = 'Comprendre qu’un jeton court se renouvelle tout seul en arrière-plan, sans action de l’utilisateur ni code de votre part.'

export default function DemoRenouvellement() {
  const auth = useAuth()
  const [maintenant, setMaintenant] = useState(() => Date.now())
  const [journal, setJournal] = useState<string[]>([])

  useEffect(() => {
    const id = setInterval(() => setMaintenant(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // Les événements d'oidc-client-ts : chaque add… renvoie la fonction de désabonnement
  useEffect(() => {
    const noter = (texte: string) => setJournal((j) => [`${new Date().toLocaleTimeString('fr-FR')} · ${texte}`, ...j])
    const desabonnements = [
      auth.events.addAccessTokenExpiring(() => noter('jeton bientôt expiré : renouvellement lancé')),
      auth.events.addUserLoaded(() => noter('nouveau jeton reçu (POST /token, grant_type=refresh_token)')),
      auth.events.addSilentRenewError((e) => noter(`échec du renouvellement : ${e.message}`)),
    ]
    return () => desabonnements.forEach((d) => d())
  }, [auth.events])

  if (!auth.isAuthenticated) return <p className="carte">Connectez-vous d’abord avec la démo D17 (Keycloak lancé).</p>

  const reste = Math.round(((auth.user?.expires_at ?? 0) * 1000 - maintenant) / 1000)
  return (
    <div className="carte">
      <p>
        Le jeton expire dans <strong>{reste} s</strong> (durée 120 s sur le Keycloak de formation ; renouvellement 60 s avant).
      </p>
      <ul>
        {journal.map((l, i) => (
          <li key={journal.length - i}>{l}</li>
        ))}
      </ul>
    </div>
  )
}
