import { useState } from 'react'

export const titre = 'D24 · Rendu conditionnel et le piège du 0'
export const objectif = 'Savoir afficher sous condition avec un ternaire, un && ou un retour anticipé, et éviter le « 0 » affiché par un nombre à gauche du &&.'

function Places({ places }: { places: number }) {
  if (places < 0) return null // retour anticipé : rien à afficher
  return (
    <ul>
      <li>Ternaire : {places > 0 ? `${places} places` : 'Complet'}</li>
      <li>Et logique : {places > 0 && <button>S’inscrire</button>}</li>
      {/* Piège : avec places = 0, pas de bouton mais un « 0 » (un nombre s'affiche, false non) */}
      <li>Piège : {places && <button>S’inscrire</button>}</li>
    </ul>
  )
}

export default function DemoRenduConditionnel() {
  const [places, setPlaces] = useState(2)
  return (
    <div className="carte">
      <button onClick={() => setPlaces(places - 1)}>Une place de moins</button>
      <Places places={places} />
    </div>
  )
}
