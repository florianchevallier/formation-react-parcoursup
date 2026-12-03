import { useMemo, useState } from 'react'

export const titre = 'Atelier 3 · useMemo : ne pas refiltrer pour rien'
export const objectif = 'Recalculer un filtre seulement quand ce dont il dépend change.'

// CORRIGÉ
// Pourquoi « filtrage » à chaque « J'aime » : setJaime redessine le composant,
// et tout le corps de la fonction se réexécute, filtrer compris.

const TYPES = ['BTS', 'BUT', 'Licence', 'CPGE']
const FORMATIONS = Array.from({ length: 5000 }, (_, i) => `Formation ${i + 1} · ${TYPES[i % 4]}`)

function filtrer(recherche: string) {
  console.log('filtrage')
  return FORMATIONS.filter((f) => f.toLowerCase().includes(recherche.toLowerCase()))
}

export default function AtelierMemo() {
  const [recherche, setRecherche] = useState('')
  const [jaime, setJaime] = useState(0)

  // Recalculé seulement quand recherche change ; sinon React rend le résultat gardé
  const visibles = useMemo(() => filtrer(recherche), [recherche])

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
