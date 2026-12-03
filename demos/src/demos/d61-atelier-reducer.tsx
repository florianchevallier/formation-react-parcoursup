import { useReducer } from 'react'

export const titre = 'Atelier 2 · useReducer : les places d’une formation'
export const objectif = 'Ranger toutes les règles de modification dans un reducer.'

// CORRIGÉ

const CAPACITE = 3

type Action =
  | { type: 'inscrire' }
  | { type: 'desister' }
  | { type: 'reinitialiser' }
  | { type: 'inscrireGroupe'; nombre: number } // bonus

// Une fonction pure : l'état d'avant + l'action → l'état d'après
function placesReducer(inscrits: number, action: Action): number {
  switch (action.type) {
    case 'inscrire':
      return Math.min(inscrits + 1, CAPACITE)
    case 'desister':
      return Math.max(inscrits - 1, 0)
    case 'reinitialiser':
      return 0
    case 'inscrireGroupe': // bonus
      return Math.min(inscrits + action.nombre, CAPACITE)
  }
}

export default function AtelierReducer() {
  const [inscrits, dispatch] = useReducer(placesReducer, 0)

  return (
    <div className="carte">
      <p>
        {inscrits} / {CAPACITE} places prises {inscrits === CAPACITE && '· complet'}
      </p>
      <button onClick={() => dispatch({ type: 'inscrire' })}>Inscrire</button>
      <button onClick={() => dispatch({ type: 'desister' })}>Désister</button>
      <button onClick={() => dispatch({ type: 'reinitialiser' })}>Réinitialiser</button>
      <button onClick={() => dispatch({ type: 'inscrireGroupe', nombre: 2 })}>Inscrire 2 personnes</button>
    </div>
  )
}
