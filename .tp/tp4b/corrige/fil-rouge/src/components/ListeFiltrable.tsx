import type { ChangeEvent } from 'react'
import { useFiltresUrl } from '../hooks/useFiltresUrl'
import type { Formation } from '../types'
import { filtrerFormations, type Filtres } from './filtrer'
import { TableFormations } from './TableFormations'

const AUCUN_FILTRE: Filtres = { texte: '', mode: 'tous', publieesSeulement: false }

export function ListeFiltrable({ formations }: { formations: Formation[] }) {
  // TP4b : les filtres choisis par l'utilisateur sont rangés dans l'URL (voir hooks/useFiltresUrl.ts).
  // Le hook a la même forme que useState : le reste du composant ne change pas.
  const [filtres, setFiltres] = useFiltresUrl()

  // Tout le reste se calcule à chaque rendu : pas de second state, pas de useEffect
  const visibles = filtrerFormations(formations, filtres)
  const filtreActif = filtres.texte !== '' || filtres.mode !== 'tous' || filtres.publieesSeulement === true

  let compteur = visibles.length + ' formation'
  if (visibles.length > 1) compteur += 's'

  // Chaque changement donne un NOUVEL objet à setFiltres : copie de filtres, un seul champ change
  function changerTexte(e: ChangeEvent<HTMLInputElement>) {
    setFiltres({ ...filtres, texte: e.target.value })
  }
  function changerMode(e: ChangeEvent<HTMLSelectElement>) {
    setFiltres({ ...filtres, mode: e.target.value as Filtres['mode'] })
  }
  function changerPubliees(e: ChangeEvent<HTMLInputElement>) {
    setFiltres({ ...filtres, publieesSeulement: e.target.checked })
  }

  return (
    <>
      <div className="filtres">
        <label>
          Rechercher
          <input type="search" value={filtres.texte} onChange={changerTexte} />
        </label>
        <label>
          Mode
          <select value={filtres.mode} onChange={changerMode}>
            <option value="tous">Tous</option>
            <option value="initiale">Formation initiale</option>
            <option value="apprentissage">Apprentissage</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={filtres.publieesSeulement === true} onChange={changerPubliees} /> Publiées seulement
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
