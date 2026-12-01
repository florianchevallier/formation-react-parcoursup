import type { Formation } from '../types'
import { TableFormations } from './TableFormations'

// TODO TP2 : un formulaire contrôlé au-dessus de la table (voir ENONCE.md), les champs dans un <div className="filtres">
// - un state filtres (type Filtres, dans filtrer.ts) : { texte: '', mode: 'tous' } au départ
// - un <input type="search"> libellé « Rechercher » et un <select> libellé « Mode » (tous / initiale / apprentissage),
//   chacun avec value (lu dans filtres) et onChange (qui appelle setFiltres avec un NOUVEL objet)
// - le compteur « N formation(s) », puis la table des formations visibles
// La liste visible se CALCULE à chaque rendu : filtrerFormations(formations, filtres). Ni second useState, ni useEffect.
// Bonus (tests tp2-bonus) : bouton « Réinitialiser », case « Publiées seulement », message si aucun résultat, un test à écrire.
export function ListeFiltrable({ formations }: { formations: Formation[] }) {
  return <TableFormations formations={formations} />
}
