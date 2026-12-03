import { useEffect, useState } from 'react'

export const titre = 'Atelier 4 · Un hook maison : un brouillon qui survit au F5'
export const objectif = 'Sortir une logique réutilisable dans un hook : useStockageLocal.'

// CORRIGÉ

function useStockageLocal(cle: string, valeurInitiale: string): [string, (v: string) => void] {
  // La fonction passée à useState ne s'exécute qu'au premier rendu.
  // ?? : si getItem renvoie null (rien d'enregistré), on prend valeurInitiale
  const [valeur, setValeur] = useState(() => localStorage.getItem(cle) ?? valeurInitiale)

  useEffect(() => {
    localStorage.setItem(cle, valeur)
  }, [cle, valeur])

  return [valeur, setValeur]
}

export default function AtelierHook() {
  const [motivation, setMotivation] = useStockageLocal('atelier-motivation', '')
  const [remarque, setRemarque] = useStockageLocal('atelier-remarque', '')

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
