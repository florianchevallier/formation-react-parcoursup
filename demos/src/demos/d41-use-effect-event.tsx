import { useEffect, useEffectEvent, useState } from 'react'

export const titre = 'D41 · useEffectEvent : lire sans redéclencher'
export const objectif = 'Savoir distinguer ce qui doit relancer un effet, une dépendance, de ce qu’il lit seulement, à passer par useEffectEvent.'

type Theme = 'clair' | 'sombre'
interface Ligne { texte: string; theme: Theme; systeme: boolean }

// Une « connexion » à un salon de discussion : l'effet doit se relancer quand le salon change, PAS quand le thème change
function connecter(salon: string, journal: (texte: string, systeme?: boolean) => void) {
  journal(`Connexion à #${salon}`, true)
  const id = setInterval(() => journal(`Message reçu dans #${salon}`), 2000)
  return () => {
    clearInterval(id)
    journal(`Déconnexion de #${salon}`, true)
  }
}

export default function DemoEffectEvent() {
  const [salon, setSalon] = useState('general')
  const [theme, setTheme] = useState<Theme>('clair')
  const [lignes, setLignes] = useState<Ligne[]>([])

  // Lit toujours le thème le plus récent, sans être une dépendance de l'effet
  const noter = useEffectEvent((texte: string, systeme = false) =>
    setLignes((l) => [{ texte, theme, systeme }, ...l]),
  )

  // En développement, StrictMode monte, démonte puis remonte le composant : d'où « Connexion, Déconnexion, Connexion » au chargement
  useEffect(() => connecter(salon, noter), [salon])

  const sombre = theme === 'sombre'
  const connexions = lignes.filter((l) => l.texte.startsWith('Connexion')).length
  return (
    <div className="carte">
      <button onClick={() => setSalon((s) => (s === 'general' ? 'formation' : 'general'))}>Changer de salon</button>{' '}
      <button onClick={() => setTheme(sombre ? 'clair' : 'sombre')}>Passer en thème {sombre ? 'clair' : 'sombre'}</button>{' '}
      <button onClick={() => setLignes([])}>Vider le journal</button>

      {/* Le panneau suit le thème actuel ; chaque message garde le thème lu à son arrivée */}
      <div style={{ ...panneau, ...panneaux[theme] }}>
        <div style={entete}>
          <strong style={{ color: 'inherit' }}>#{salon}</strong>
          <span>Connexions : {connexions}</span>
        </div>
        <ul>
          {lignes.slice(0, 6).map((l, i) =>
            l.systeme ? (
              <li key={i} style={{ ...evenement, color: l.texte.startsWith('Déconnexion') ? 'var(--corail)' : 'inherit' }}>{l.texte}</li>
            ) : (
              <li key={i} style={bulles[l.theme]}>
                {l.texte} <small style={{ opacity: 0.7 }}>· thème {l.theme}</small>
              </li>
            ),
          )}
        </ul>
      </div>
    </div>
  )
}

const panneaux = {
  clair: { background: 'var(--papier)', color: 'var(--encre)' },
  sombre: { background: 'var(--encre)', color: 'var(--bleu-clair)' },
}
const bulles = {
  clair: { background: '#fff', color: 'var(--encre)' },
  sombre: { background: '#323d6b', color: '#fff' },
}
const panneau = { marginTop: '1rem', padding: '0.9rem 1rem', borderRadius: '0.75rem', minHeight: '16rem', transition: 'background-color 0.3s, color 0.3s' }
const entete = { display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }
const evenement = { background: 'none', boxShadow: 'none', padding: '0.1rem 0.75rem', fontSize: '0.85rem', fontWeight: 600 }