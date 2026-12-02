import { useEffect, useState } from 'react'
import { useApi } from '../api/ApiContext'
import type { Etat, Formation } from '../types'

export function useFormations(): Etat<Formation[]> {
  const api = useApi()
  const [etat, setEtat] = useState<Etat<Formation[]>>({ statut: 'chargement' })

  useEffect(() => {
    const controleur = new AbortController()
    api.listerFormations(controleur.signal).then(
      (donnees) => {
        if (!controleur.signal.aborted) setEtat({ statut: 'succes', donnees })
      },
      (erreur: Error) => {
        if (!controleur.signal.aborted) setEtat({ statut: 'erreur', erreur })
      },
    )
    return () => controleur.abort()
  }, [api])

  return etat
}

export function useFormation(id: string): Etat<Formation> {
  const api = useApi()
  const [resultat, setResultat] = useState<{ id: string; etat: Etat<Formation> }>()

  useEffect(() => {
    const controleur = new AbortController()
    api.lireFormation(id, controleur.signal).then(
      (donnees) => {
        if (!controleur.signal.aborted) setResultat({ id, etat: { statut: 'succes', donnees } })
      },
      (erreur: Error) => {
        if (!controleur.signal.aborted) setResultat({ id, etat: { statut: 'erreur', erreur } })
      },
    )
    return () => controleur.abort()
  }, [api, id])

  return resultat?.id === id ? resultat.etat : { statut: 'chargement' }
}
