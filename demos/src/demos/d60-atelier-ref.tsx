import { useState } from 'react'

export const titre = 'Atelier 1 · useRef : le champ de recherche'
export const objectif = 'Donner le focus à un champ, et compter les frappes sans redessiner l’écran.'

// À FAIRE
// 1. « Rechercher » avec un champ vide : mettre le curseur dans le champ (focus).
// 2. Compter les frappes dans une ref (pas dans un state).
//    « Combien de frappes ? » affiche le total dans la console.
// Fini quand : le focus marche, et taper dans le champ n'ajoute aucun rendu en plus du texte.

export default function AtelierRef() {
  const [texte, setTexte] = useState('')
  const [resultat, setResultat] = useState('')

  const rechercher = () => {
    if (texte.trim() === '') {
      // TODO 1 : mettre le focus dans le champ
      return
    }
    setResultat(`Recherche de « ${texte} »`)
  }

  const combien = () => {
    // TODO 2 : afficher le nombre de frappes dans la console
  }

  return (
    <div className="carte">
      <label>
        Formation <input value={texte} onChange={(e) => setTexte(e.target.value)} />
      </label>
      <button onClick={rechercher}>Rechercher</button>
      <button onClick={combien}>Combien de frappes ?</button>
      <p>{resultat}</p>
    </div>
  )
}
