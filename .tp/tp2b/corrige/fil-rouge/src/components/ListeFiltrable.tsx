import { useState, type ChangeEvent } from 'react'
import type { Formation } from '../types'
import { filtrerFormations, type Filtres } from './filtrer'
import { TableFormations } from './TableFormations'

const AUCUN_FILTRE: Filtres = { texte: '', mode: 'tous', publieesSeulement: false }

export function ListeFiltrable({ formations }: { formations: Formation[] }) {
  // Les filtres choisis par l'utilisateur
  const [filtres, setFiltres] = useState<Filtres>(AUCUN_FILTRE)
  // TP2b : les favoris vivent ici, dans le parent commun du formulaire et de la table.
  // Le state ne garde que les choix de l'utilisateur : les ids cochés, et la case « Favoris seulement ».
  const [favoris, setFavoris] = useState<string[]>([])
  const [favorisSeulement, setFavorisSeulement] = useState(false)

  // Tout le reste se calcule à chaque rendu : pas de state en plus, pas de useEffect
  let visibles = filtrerFormations(formations, filtres)
  if (favorisSeulement) {
    visibles = visibles.filter((f) => favoris.includes(f.id))
  }
  const filtreActif = filtres.texte !== '' || filtres.mode !== 'tous' || filtres.publieesSeulement === true

  let compteur = visibles.length + ' formation'
  if (visibles.length > 1) compteur += 's'

  let compteurFavoris = favoris.length + ' favori'
  if (favoris.length > 1) compteurFavoris += 's'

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

  // Un NOUVEAU tableau à chaque fois : filter pour retirer, [...favoris, id] pour ajouter (jamais push)
  function basculerFavori(id: string) {
    if (favoris.includes(id)) {
      setFavoris(favoris.filter((favori) => favori !== id))
    } else {
      setFavoris([...favoris, id])
    }
  }
  function changerFavorisSeulement(e: ChangeEvent<HTMLInputElement>) {
    setFavorisSeulement(e.target.checked)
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
        <label>
          <input type="checkbox" checked={favorisSeulement} onChange={changerFavorisSeulement} /> Favoris seulement
        </label>
        <button type="button" onClick={() => setFiltres(AUCUN_FILTRE)} disabled={!filtreActif}>
          Réinitialiser
        </button>
      </div>
      <p aria-live="polite">{compteur}</p>
      <p>{compteurFavoris}</p>
      {visibles.length === 0 && formations.length > 0 ? (
        <p>Aucune formation ne correspond à votre recherche.</p>
      ) : (
        <TableFormations formations={visibles} favoris={favoris} onBasculerFavori={basculerFavori} />
      )}
    </>
  )
}
