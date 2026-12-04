import { useState } from 'react'
import { ListeFiltrable } from '../components/ListeFiltrable'
import type { Formation } from '../types'

export default function FormationsPage() {
  const [formations] = useState<Formation[]>() // TODO TP5 : charger les formations avec fetch (un useEffect ; voir ENONCE.md)

  return (
    <section>
      <h1>Formations</h1>
      {!formations && <p>Chargement…</p>}
      {formations && <ListeFiltrable formations={formations} />}
    </section>
  )
}
