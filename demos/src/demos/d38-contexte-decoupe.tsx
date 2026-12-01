import { createContext, memo, use, useState, type ReactNode } from 'react'

export const titre = 'D38 · Context : qui se re-rend ?'
export const objectif = 'Comprendre que tous les lecteurs d’un contexte se redessinent quand sa valeur change, et savoir découper le contexte par sujet.'

// Un compteur de rendus visible : la couleur change à chaque rendu
function Flash({ nom }: { nom: string }) {
  const teinte = Math.floor(Math.random() * 360) // eslint-disable-line react-hooks/purity -- volontaire : visualiser chaque rendu
  return <p style={{ background: `hsl(${teinte} 80% 90%)`, padding: '0.25rem' }}>{nom} vient de se rendre</p>
}

// Avant : un seul contexte pour deux valeurs, et changer le thème re-rend aussi ceux qui ne lisent que l'utilisateur
const ToutContext = createContext({ utilisateur: 'camille', theme: 'clair' })

// Après : deux contextes, chaque consommateur ne dépend que de ce qu'il lit
const UtilisateurContext = createContext('camille')
const ThemeContext = createContext('clair')

const LitUtilisateurTout = memo(function LitUtilisateurTout() {
  const { utilisateur } = use(ToutContext)
  return <Flash nom={`Lit seulement l'utilisateur (${utilisateur}), contexte unique`} />
})
const LitUtilisateurDecoupe = memo(function LitUtilisateurDecoupe() {
  const utilisateur = use(UtilisateurContext)
  return <Flash nom={`Lit seulement l'utilisateur (${utilisateur}), contexte découpé`} />
})
const LitTheme = memo(function LitTheme() {
  const theme = use(ThemeContext)
  return <Flash nom={`Lit le thème (${theme})`} />
})

function Fournisseurs({ theme, children }: { theme: string; children: ReactNode }) {
  return (
    <ToutContext value={{ utilisateur: 'camille', theme }}>
      <UtilisateurContext value="camille">
        <ThemeContext value={theme}>{children}</ThemeContext>
      </UtilisateurContext>
    </ToutContext>
  )
}

export default function DemoContexteDecoupe() {
  const [theme, setTheme] = useState('clair')
  return (
    <div className="carte">
      <button onClick={() => setTheme((t) => (t === 'clair' ? 'sombre' : 'clair'))}>Changer le thème</button>
      <Fournisseurs theme={theme}>
        <LitUtilisateurTout />
        <LitUtilisateurDecoupe />
        <LitTheme />
      </Fournisseurs>
    </div>
  )
}
