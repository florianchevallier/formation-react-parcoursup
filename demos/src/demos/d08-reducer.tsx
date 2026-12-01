import { useReducer } from 'react'

export const titre = 'D8 · useReducer'
export const objectif = 'Savoir centraliser les transitions d’état dans un reducer pur : les composants disent ce qui s’est passé, le reducer décide du nouvel état.'

interface Voeu {
  id: number
  nom: string
  confirme: boolean
}

// Toutes les transitions d'état au même endroit, testables sans React : (état, action) => nouvel état
type Action = { type: 'ajouter'; nom: string } | { type: 'basculer'; id: number } | { type: 'vider' }

export function voeuxReducer(voeux: Voeu[], action: Action): Voeu[] {
  switch (action.type) {
    case 'ajouter':
      return [...voeux, { id: voeux.length + 1, nom: action.nom, confirme: false }]
    case 'basculer':
      return voeux.map((v) => (v.id === action.id ? { ...v, confirme: !v.confirme } : v))
    case 'vider':
      return []
  }
}

export default function DemoReducer() {
  const [voeux, dispatch] = useReducer(voeuxReducer, [])
  return (
    <div className="carte">
      <button onClick={() => dispatch({ type: 'ajouter', nom: `Vœu ${voeux.length + 1}` })}>Ajouter</button>{' '}
      <button onClick={() => dispatch({ type: 'vider' })}>Vider</button>
      <ul>
        {voeux.map((v) => (
          <li key={v.id}>
            <label>
              <input type="checkbox" checked={v.confirme} onChange={() => dispatch({ type: 'basculer', id: v.id })} /> {v.nom}
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}
