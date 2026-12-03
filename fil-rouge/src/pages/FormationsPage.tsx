import { useEffect, useState } from 'react'
import { useApi } from '../api/useApi'
import { ListeFiltrable } from '../components/ListeFiltrable'
import type { Formation } from '../types'

export default function FormationsPage() {
  const api = useApi()
  const [formations, setFormations] = useState<Formation[]>()
  const [erreur, setErreur] = useState<Error>()

  useEffect(() => {
    api.get<Formation[]>('/formations/records').then(setFormations).catch(setErreur)
  }, [api])

  return (
    <section>
      <h1>Formations</h1>
      {erreur && <p role="alert">Erreur : {erreur.message}</p>}
      {!formations && !erreur && <p>Chargement…</p>}
      {formations && <ListeFiltrable formations={formations} />}
    </section>
  )
}
