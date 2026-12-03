import { useEffect, useState } from 'react'
import { ListeFiltrable } from '../components/ListeFiltrable'
import type { Formation } from '../types'

const URL_FORMATIONS = '/kinto/v1/buckets/catalogue/collections/formations/records'

export default function FormationsPage() {
  const [formations, setFormations] = useState<Formation[]>()
  const [erreur, setErreur] = useState<Error>()

  useEffect(() => {
    fetch(URL_FORMATIONS)
      .then((reponse) => {
        if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`)
        return reponse.json()
      })
      .then((corps) => setFormations(corps.data))
      .catch((e: Error) => setErreur(e))
  }, [])

  return (
    <section>
      <h1>Formations</h1>
      {erreur && <p role="alert">Erreur : {erreur.message}</p>}
      {!formations && !erreur && <p>Chargement…</p>}
      {formations && <ListeFiltrable formations={formations} />}
    </section>
  )
}
