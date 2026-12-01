import { useState } from 'react'

export const titre = 'D22 · Remonter le state : les props descendent, les événements remontent'
export const objectif = 'Savoir placer un state partagé dans le parent commun : les données descendent en props, les événements remontent par des callbacks.'

const formations = ['BTS SIO', 'BUT Informatique', 'Licence pro Web']

// Enfant 1 : affiche, et PRÉVIENT le parent au clic. Il ne possède pas le state.
function Choix({ choix, onChoisir }: { choix: string; onChoisir: (formation: string) => void }) {
  return (
    <ul>
      {formations.map((f) => (
        <li key={f}>
          <label>
            <input type="radio" checked={choix === f} onChange={() => onChoisir(f)} /> {f}
          </label>
        </li>
      ))}
    </ul>
  )
}

// Enfant 2 : ne fait qu'afficher
function Resume({ choix }: { choix: string }) {
  return <p>Formation choisie : {choix || 'aucune'}</p>
}

// Le parent commun possède le state que ses deux enfants partagent
export default function DemoRemonterState() {
  const [choix, setChoix] = useState('')
  function choisir(formation: string) {
    setChoix(formation)
  }
  return (
    <div className="carte">
      <Choix choix={choix} onChoisir={choisir} />
      <Resume choix={choix} />
    </div>
  )
}
