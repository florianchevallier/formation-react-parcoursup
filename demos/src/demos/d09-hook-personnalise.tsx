import { useEffect, useState } from 'react'
import type { Formation } from '../../../mock-api/data'

export const titre = 'D9 · Hooks personnalisés : useHeure, puis useFormations'
export const objectif = 'Savoir extraire dans un hook personnalisé une logique qui utilise des hooks, pour que le composant ne voie plus que le résultat.'

// Un hook personnalisé = une fonction use… qui appelle d'autres hooks. Il partage une LOGIQUE, pas un état.

// 1. Le plus simple : l'horloge de D5, rangée dans une fonction use…
function useHeure() {
  const [maintenant, setMaintenant] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setMaintenant(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return maintenant
}

function Horloge({ nom }: { nom: string }) {
  const maintenant = useHeure()
  return (
    <p>
      {nom} : {maintenant.toLocaleTimeString('fr-FR')}
    </p>
  )
}

// 2. La même recette pour un chargement
function useFormations(mode: string) {
  const [resultat, setResultat] = useState<{ mode: string; formations?: Formation[]; erreur?: string }>()

  useEffect(() => {
    const controleur = new AbortController() // annule la requête si le mode change avant la réponse
    fetch('/kinto/v1/buckets/catalogue/collections/formations/records', { signal: controleur.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(({ data }: { data: Formation[] }) =>
        setResultat({ mode, formations: data.filter((f) => mode === 'tous' || f.mode === mode) }),
      )
      .catch((e: Error) => {
        if (!controleur.signal.aborted) setResultat({ mode, erreur: e.message })
      })
    return () => controleur.abort()
  }, [mode])

  // Résultat d'un autre mode = périmé : on est « en chargement » (dérivé, sans setState dans l'effet)
  const aJour = resultat?.mode === mode ? resultat : undefined
  return { chargement: !aJour, formations: aJour?.formations ?? [], erreur: aJour?.erreur }
}

export default function DemoHook() {
  const [mode, setMode] = useState('tous')
  const { chargement, formations, erreur } = useFormations(mode)
  return (
    <div className="carte">
      <Horloge nom="Horloge A" />
      <Horloge nom="Horloge B" />
      <select aria-label="Mode" value={mode} onChange={(e) => setMode(e.target.value)}>
        <option value="tous">Tous</option>
        <option value="initiale">Initiale</option>
        <option value="apprentissage">Apprentissage</option>
      </select>
      {chargement && <p>Chargement…</p>}
      {erreur && <p className="erreur">{erreur}</p>}
      <ul>
        {formations.map((f) => (
          <li key={f.id}>{f.intitule}</li>
        ))}
      </ul>
    </div>
  )
}
