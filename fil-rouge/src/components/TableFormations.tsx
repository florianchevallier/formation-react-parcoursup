import type { Formation } from '../types'

// TODO TP1 : remplacer le <p> ci-dessous par une <table> (voir ENONCE.md)
// - en-tête : 5 <th scope="col"> : Intitulé, Établissement, Ville, Places, Statut
// - une ligne <tr> par formation, avec key={f.id}
// - statut : « Publiée » si f.statut vaut 'publiee', sinon « Brouillon »
// - si la liste est vide : <p>Aucune formation.</p> et pas de table
// Bonus (tests tp1-bonus) : une <caption> « 5 formations · 222 places », un tri par places sur l'en-tête
export function TableFormations({ formations }: { formations: Formation[] }) {
  return <p>TODO TP1 : {formations.length} formations à afficher</p>
}
