import { useEffect, useState } from 'react'
import type { Formation } from '../../../mock-api/data'

export const titre = 'D51 · Course de requêtes et AbortController'
export const objectif = 'Comprendre que la dernière réponse arrivée gagne, pas la dernière demandée, et qu’un effet qui lance une requête l’annule dans son nettoyage.'

// f1 répond lentement, f3 vite : cliquer f1 puis tout de suite f3
const DELAIS: Record<string, number> = { f1: 1500, f3: 300 }
const urlLente = (id: string) => `/kinto/v1/demo/lent/${id}?delai=${DELAIS[id]}`

export default function DemoCourse() {
  const [id, setId] = useState<string>()
  const [annuler, setAnnuler] = useState(false)
  const [affichee, setAffichee] = useState<string>()

  useEffect(() => {
    if (!id) return
    const controleur = new AbortController()
    const signal = annuler ? controleur.signal : undefined // la case à cocher de la démo
    fetch(urlLente(id), { signal })
      .then((r) => r.json() as Promise<{ data: Formation }>)
      .then(({ data }) => setAffichee(`${data.id} · ${data.intitule}`))
      .catch(() => {}) // requête annulée : on ignore
    return () => controleur.abort()
  }, [id, annuler])

  return (
    <div className="carte">
      <label>
        <input type="checkbox" checked={annuler} onChange={(e) => setAnnuler(e.target.checked)} /> Annuler la requête
        précédente (AbortController)
      </label>
      <button onClick={() => setId('f1')}>Ouvrir f1 (1,5 s)</button>{' '}
      <button onClick={() => setId('f3')}>Ouvrir f3 (0,3 s)</button>
      <p>
        Demandée : <strong>{id ?? '…'}</strong> · Affichée : <strong>{affichee ?? '…'}</strong>
      </p>
      {id && affichee && !affichee.startsWith(id) && <p className="erreur">L’écran affiche une autre formation que celle demandée !</p>}
    </div>
  )
}
