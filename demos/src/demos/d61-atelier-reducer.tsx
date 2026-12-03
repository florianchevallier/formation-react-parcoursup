import { useState } from 'react'

export const titre = 'Atelier 2 · useReducer : les places d’une formation'
export const objectif = 'Ranger toutes les règles de modification dans un reducer.'

// À FAIRE : remplacer les trois setInscrits par un useReducer.
// 1. Écrire le type Action : { type: 'inscrire' } | { type: 'desister' } | { type: 'reinitialiser' }.
// 2. Écrire placesReducer(inscrits, action) : jamais moins de 0, jamais plus que CAPACITE.
// 3. Dans le composant : const [inscrits, dispatch] = useReducer(placesReducer, 0).
// Fini quand : les boutons marchent comme avant, et le composant n'a plus aucune règle.
// Bonus : une action 'inscrireGroupe' avec un nombre (inscrire 2 personnes d'un coup).

const CAPACITE = 3

export default function AtelierReducer() {
  const [inscrits, setInscrits] = useState(0)

  return (
    <div className="carte">
      <p>
        {inscrits} / {CAPACITE} places prises {inscrits === CAPACITE && '· complet'}
      </p>
      <button onClick={() => setInscrits((n) => Math.min(n + 1, CAPACITE))}>Inscrire</button>
      <button onClick={() => setInscrits((n) => Math.max(n - 1, 0))}>Désister</button>
      <button onClick={() => setInscrits(0)}>Réinitialiser</button>
    </div>
  )
}
