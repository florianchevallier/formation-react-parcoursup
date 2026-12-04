import { useState } from 'react'
import { estMode, LIBELLES_MODE, type Formation } from '../types'
import { filtrerFormations, type Filtres } from './filtrer'
import { TableFormations } from './TableFormations'

const AUCUN_FILTRE: Filtres = { texte: '', mode: 'tous', publieesSeulement: false }

export function ListeFiltrable({ formations }: { formations: Formation[] }) {
  // Un seul state : les filtres choisis par l'utilisateur
  const [filtres, setFiltres] = useState<Filtres>(AUCUN_FILTRE)

  // Tout le reste se calcule à chaque rendu : pas de second state, pas de useEffect
  const visibles = filtrerFormations(formations, filtres)
  const filtreActif = filtres.texte !== '' || filtres.mode !== 'tous' || filtres.publieesSeulement === true

  let compteur = visibles.length + ' formation'
  if (visibles.length > 1) compteur += 's'

  // Un seul changement possible : un champ de filtres prend une nouvelle valeur
  function changer<K extends keyof Filtres>(champ: K, valeur: Filtres[K]) {
    setFiltres({ ...filtres, [champ]: valeur })
  }

  return (
    <>
      <div className="filtres">
        <label>
          Rechercher
          <input type="search" value={filtres.texte} onChange={(e) => changer('texte', e.target.value)} />
        </label>
        <label>
          Mode
          <select
            value={filtres.mode}
            onChange={(e) => changer('mode', estMode(e.target.value) ? e.target.value : 'tous')}
          >
            <option value="tous">Tous</option>
            {Object.entries(LIBELLES_MODE).map(([mode, libelle]) => (
              <option key={mode} value={mode}>
                {libelle}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={filtres.publieesSeulement === true}
            onChange={(e) => changer('publieesSeulement', e.target.checked)}
          />{' '}
          Publiées seulement
        </label>
        <button type="button" onClick={() => setFiltres(AUCUN_FILTRE)} disabled={!filtreActif}>
          Réinitialiser
        </button>
      </div>
      <p aria-live="polite">{compteur}</p>
      {visibles.length === 0 && formations.length > 0 ? (
        <p>Aucune formation ne correspond à votre recherche.</p>
      ) : (
        <TableFormations formations={visibles} />
      )}
    </>
  )
}
