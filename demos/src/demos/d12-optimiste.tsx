import { useOptimistic, useState, useTransition } from 'react'

export const titre = 'D12 · useOptimistic'
export const objectif = 'Comprendre comment useOptimistic affiche le résultat attendu avant la réponse, puis revient seul à la vraie valeur en cas d’échec.'

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function enregistrerFavori(valeur: boolean, refuser: boolean): Promise<boolean> {
  await attendre(1000)
  if (refuser) throw new Error('Le serveur a refusé') // case « Le serveur refuse » cochée : on voit le retour arrière
  return valeur
}
export default function DemoOptimiste() {
  const [favori, setFavori] = useState(false)
  const [favoriAffiche, setFavoriOptimiste] = useOptimistic(favori)
  const [enCours, demarrer] = useTransition()
  const [erreur, setErreur] = useState<string>()
  const [refuser, setRefuser] = useState(false)

  const basculer = () =>
    demarrer(async () => {
      setErreur(undefined)
      setFavoriOptimiste(!favori) // affiché tout de suite, le temps de la transition
      try {
        setFavori(await enregistrerFavori(!favori, refuser)) // la vraie valeur remplace l'optimiste
      } catch (e) {
        setErreur((e as Error).message) // la transition se termine : l'affichage revient à `favori`
      }
    })

  return (
    <div className="carte">
      <label>
        <input type="checkbox" checked={refuser} onChange={(e) => setRefuser(e.target.checked)} /> Le serveur refuse
      </label>
      <button onClick={basculer} aria-pressed={favoriAffiche} aria-busy={enCours}>
        {favoriAffiche ? 'En favori' : 'Mettre en favori'}
      </button>
      {enCours && <span> enregistrement…</span>}
      {erreur && <p className="erreur">{erreur}</p>}
    </div>
  )
}
