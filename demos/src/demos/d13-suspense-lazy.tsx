import { lazy, Suspense, use, useState } from 'react'
import type { Formation } from '../../../mock-api/data'

export const titre = 'D13 · Suspense : lazy() et use()'
export const objectif = 'Comprendre comment Suspense déclare l’attente un niveau au-dessus, pour du code chargé à la demande (lazy) comme pour une donnée (use).'

// lazy : le code du composant n'est téléchargé qu'au premier affichage (un fichier JS à part au build)
const GrosComposant = lazy(async () => {
  await new Promise((r) => setTimeout(r, 1000)) // pour voir le fallback
  return import('./d03-compteur-liste')
})

// use(promesse) suspend le composant jusqu'à la résolution. La promesse doit être créée HORS du rendu
// (sinon une nouvelle promesse à chaque rendu = boucle) : ici à la demande, dans un gestionnaire d'événement.
const chargerFormations = () =>
  fetch('/kinto/v1/buckets/catalogue/collections/formations/records')
    .then((r) => r.json())
    .then(({ data }: { data: Formation[] }) => data)

function ListeFormations({ promesse }: { promesse: Promise<Formation[]> }) {
  const formations = use(promesse)
  return (
    <ul>
      {formations.map((f) => (
        <li key={f.id}>{f.intitule}</li>
      ))}
    </ul>
  )
}

export default function DemoSuspense() {
  const [afficher, setAfficher] = useState(false)
  const [promesse, setPromesse] = useState<Promise<Formation[]>>()
  return (
    <>
      <div className="carte">
        <h3>Le composant de D03 (compteur et liste), chargé à la demande</h3> <button onClick={() => setAfficher(true)}>Charger le composant lazy</button>
        {afficher && (
          <Suspense fallback={<p>Téléchargement du code…</p>}>
            <GrosComposant />
          </Suspense>
        )}
      </div>
      <div className="carte">
        <button onClick={() => setPromesse(chargerFormations())}>Charger les formations avec use()</button>
        {promesse && (
          <Suspense fallback={<p>Chargement des données…</p>}>
            <ListeFormations promesse={promesse} />
          </Suspense>
        )}
      </div>
    </>
  )
}
