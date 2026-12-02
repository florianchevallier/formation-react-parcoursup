import { useSyncExternalStore, type ComponentType } from 'react'

interface ModuleDemo {
  default: ComponentType
  titre: string
  // Une phrase : ce que la démo doit faire comprendre
  objectif: string
}

// Toutes les démos du dossier, triées par nom de fichier (d01, d02…)
const demos = Object.entries(import.meta.glob<ModuleDemo>(['./demos/d*.tsx', '!./demos/*.test.tsx'], { eager: true }))
  .map(([chemin, module]) => ({ id: chemin.slice('./demos/'.length, -'.tsx'.length), ...module }))
  .sort((a, b) => a.id.localeCompare(b.id))

// Pages « code vivant » : la démo et son vrai code côte à côte, avec les lignes exécutées à chaque geste
const visus = import.meta.glob<{ default: ComponentType }>(['./visu/d*.tsx', '!./visu/*.test.tsx'], { eager: true })

// Navigation par #ancre : pas de routeur ici, pour que les démos de routage puissent avoir le leur.
const ecouter = (rappel: () => void) => {
  window.addEventListener('hashchange', rappel)
  return () => window.removeEventListener('hashchange', rappel)
}
const lireAncre = () => window.location.hash.slice(1)

export function Coquille() {
  // #d08-reducer : la page « code vivant » s'il y en a une ; #d08-reducer?brut : la démo seule, telle qu'écrite dans son fichier
  const [id, mode] = useSyncExternalStore(ecouter, lireAncre).split('?')
  const demo = demos.find((d) => d.id === id)

  if (!demo) {
    return (
      <main>
        <h1>Démos</h1>
        <ol>
          {demos.map((d) => (
            <li key={d.id}>
              <a href={`#${d.id}`}>{d.titre}</a> <code>src/demos/{d.id}.tsx</code>
              <br />
              <small>{d.objectif}</small>
            </li>
          ))}
        </ol>
      </main>
    )
  }

  const Visu = visus[`./visu/${demo.id}.tsx`]?.default
  const Demo = Visu && mode !== 'brut' ? Visu : demo.default
  return (
    <main className={Demo === Visu ? 'large' : undefined}>
      <p>
        <a href="#">← Toutes les démos</a> · <code>demos/src/demos/{demo.id}.tsx</code>
        {Visu && (Demo === Visu ? <> · <a href={`#${demo.id}?brut`}>Démo seule</a></> : <> · <a href={`#${demo.id}`}>Avec le code</a></>)}
      </p>
      <h1>{demo.titre}</h1>
      <p className="objectif">
        <strong>Objectif :</strong> {demo.objectif}
      </p>
      <Demo />
    </main>
  )
}
