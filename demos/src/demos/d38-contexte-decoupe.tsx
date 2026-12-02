import { createContext, memo, use, useEffect, useRef, useState, type ReactNode } from 'react'

export const titre = 'D38 · Context : qui se re-rend ?'
export const objectif = 'Comprendre que tous les lecteurs d’un contexte se redessinent quand sa valeur change, et savoir découper le contexte par sujet.'

// Un compteur de rendus visible : le nombre augmente de 1 à chaque rendu du composant
// (CompteurRendus, en bas du fichier)
function Flash({ nom }: { nom: string }) {
  return <p>{nom} : <CompteurRendus /> rendu(s)</p>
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

// Compte les rendus de son parent : il est redessiné à chaque fois que son parent l'est.
// Le chiffre est écrit dans le DOM après l'affichage (écrire un state ici relancerait un rendu sans fin).
export function CompteurRendus() {
  const rendus = useRef(0)
  const nombre = useRef<HTMLElement>(null)
  const ceRendu = {} // un objet neuf à chaque rendu
  const dernierRendu = useRef<object>(null)
  useEffect(() => {
    // En développement, le StrictMode relance l'effet du montage une 2e fois : même rendu, on ne compte pas
    if (dernierRendu.current === ceRendu) return
    dernierRendu.current = ceRendu
    rendus.current += 1
    nombre.current!.textContent = String(rendus.current)
  })
  return <b ref={nombre} />
}
