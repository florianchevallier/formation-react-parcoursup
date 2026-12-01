import { useOptimistic, useState, useTransition } from 'react'

export const titre = 'D12 · useOptimistic'
export const objectif = 'Comprendre comment useOptimistic affiche le résultat attendu avant la réponse, puis revient seul à la vraie valeur en cas d’échec.'

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function enregistrerFavori(valeur: boolean): Promise<boolean> {
  await attendre(1000)
  if (Math.random() < 0.3) throw new Error('Le serveur a refusé') // 1 fois sur 3 : on voit le retour arrière
  return valeur
}

export default function DemoOptimiste() {
  const [favori, setFavori] = useState(false)
  const [favoriAffiche, setFavoriOptimiste] = useOptimistic(favori)
  const [, demarrer] = useTransition()
  const [erreur, setErreur] = useState<string>()

  const basculer = () =>
    demarrer(async () => {
      setErreur(undefined)
      setFavoriOptimiste(!favori) // affiché tout de suite, le temps de la transition
      try {
        setFavori(await enregistrerFavori(!favori)) // la vraie valeur remplace l'optimiste
      } catch (e) {
        setErreur((e as Error).message) // la transition se termine : l'affichage revient à `favori`
      }
    })

  return (
    <div className="carte">
      <button onClick={basculer} aria-pressed={favoriAffiche}>
        {favoriAffiche ? 'En favori' : 'Mettre en favori'}
      </button>
      {erreur && <p className="erreur">{erreur}</p>}
    </div>
  )
}
