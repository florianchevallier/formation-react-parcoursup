import { useState, type ChangeEvent } from 'react'
import type { Formation } from '../types'
import { filtrerFormations, type Filtres } from './filtrer'
import { TableFormations } from './TableFormations'

const AUCUN_FILTRE: Filtres = { texte: '', mode: 'tous', publieesSeulement: false }

// TODO TP2b : les favoris (voir ENONCE.md)
// - deux states de plus : favoris (les ids, un string[] vide au départ) et favorisSeulement (un booléen)
// - basculerFavori(id) : retire l'id s'il y est, l'ajoute sinon, toujours avec un NOUVEAU tableau
//   (filter pour retirer, [...favoris, id] pour ajouter) : jamais push
// - le compteur « N favori(s) » et une case « Favoris seulement » contrôlée (checked, e.target.checked)
// - si la case est cochée, visibles ne garde que les favoris : un calcul au rendu, pas un state
// - TableFormations reçoit favoris et onBasculerFavori
export function ListeFiltrable({ formations }: { formations: Formation[] }) {
  // Les filtres choisis par l'utilisateur
  const [filtres, setFiltres] = useState<Filtres>(AUCUN_FILTRE)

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
