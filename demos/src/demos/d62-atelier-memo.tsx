import { useState } from 'react'

export const titre = 'Atelier 3 · useMemo : ne pas refiltrer pour rien'
export const objectif = 'Recalculer un filtre seulement quand ce dont il dépend change.'

// À FAIRE
// 1. Console ouverte, cliquez sur « J'aime » : « filtrage » s'affiche à chaque clic. Pourquoi ?
// 2. Envelopper le calcul de `visibles` dans useMemo, avec les bonnes dépendances.
// (En dev, chaque log peut apparaître deux fois, le second en grisé : c'est le StrictMode.)
// Fini quand : « J'aime » n'affiche plus « filtrage », mais taper dans le champ, si.

const TYPES = ['BTS', 'BUT', 'Licence', 'CPGE']
const FORMATIONS = Array.from({ length: 5000 }, (_, i) => `Formation ${i + 1} · ${TYPES[i % 4]}`)

function filtrer(recherche: string) {
  console.log('filtrage')
  return FORMATIONS.filter((f) => f.toLowerCase().includes(recherche.toLowerCase()))
}

export default function AtelierMemo() {
  const [recherche, setRecherche] = useState('')
  const [jaime, setJaime] = useState(0)

  const visibles = filtrer(recherche)

  return (
    <div className="carte">
      <input placeholder="Rechercher" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
      <button onClick={() => setJaime((n) => n + 1)}>J'aime ({jaime})</button>
      <p>{visibles.length} formations</p>
      <ul>
        {visibles.slice(0, 5).map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </div>
  )
}
