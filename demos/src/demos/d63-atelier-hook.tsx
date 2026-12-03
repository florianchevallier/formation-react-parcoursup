import { useState } from 'react'

export const titre = 'Atelier 4 · Un hook maison : un brouillon qui survit au F5'
export const objectif = 'Sortir une logique réutilisable dans un hook : useStockageLocal.'

// À FAIRE
// 1. Écrivez le hook useStockageLocal(cle: string, valeurInitiale: string),
//    qui renvoie [valeur, setValeur] comme useState :
//    - au premier rendu, il lit localStorage.getItem(cle) (valeurInitiale si rien) ;
//    - à chaque changement de valeur, il écrit localStorage.setItem(cle, valeur) (dans un useEffect).
//    TypeScript : donnez au hook son type de retour, [string, (v: string) => void].
// 2. Utilisez-le pour les deux champs ci-dessous, avec deux clés différentes.
// Fini quand : vous tapez, F5, le texte est toujours là ; les deux champs ne se mélangent pas.

export default function AtelierHook() {
  const [motivation, setMotivation] = useState('')
  const [remarque, setRemarque] = useState('')

  return (
    <div className="carte">
      <label>
        Projet de formation motivé
        <textarea value={motivation} onChange={(e) => setMotivation(e.target.value)} />
      </label>
      <label>
        Remarque pour le jury <input value={remarque} onChange={(e) => setRemarque(e.target.value)} />
      </label>
    </div>
  )
}
