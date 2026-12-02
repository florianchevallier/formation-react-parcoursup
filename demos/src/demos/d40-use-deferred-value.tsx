import { memo, useDeferredValue, useState } from 'react'

export const titre = 'D40 · useDeferredValue : la saisie d’abord'
export const objectif = 'Savoir garder une saisie fluide avec useDeferredValue : le champ suit la frappe, le calcul lourd suit quand il peut.'

const villes = Array.from({ length: 2000 }, (_, i) => `Ville ${i} ${['Toulouse', 'Tarbes', 'Albi', 'Rodez', 'Auch'][i % 5]}`)

// Lenteur simulée : une boucle qui occupe le processeur pendant `ms` millisecondes
function occuper(ms: number) {
  const debut = performance.now()
  while (performance.now() - debut < ms) {
    // on attend
  }
}

const Resultats = memo(function Resultats({ recherche }: { recherche: string }) {
  occuper(120) // un filtrage qui prend 120 ms
  const trouvees = villes.filter((v) => v.toLowerCase().includes(recherche.toLowerCase()))
  return <p>{trouvees.length} villes trouvées pour « {recherche} »</p>
})

export default function DemoDeferred() {
  const [recherche, setRecherche] = useState('')
  const [differer, setDifferer] = useState(false)
  // La valeur différée retarde sur la saisie : React rend d'abord le champ, la liste ensuite
  const differee = useDeferredValue(recherche)
  const utilisee = differer ? differee : recherche
  return (
    <div className="carte">
      <label>
        <input type="checkbox" checked={differer} onChange={(e) => setDifferer(e.target.checked)} /> Avec useDeferredValue
      </label>
      <label>
        Rechercher <input value={recherche} onChange={(e) => setRecherche(e.target.value)} />
      </label>
      <div style={{ opacity: utilisee !== recherche ? 0.5 : 1 }}>
        <Resultats recherche={utilisee} />
      </div>
    </div>
  )
}
