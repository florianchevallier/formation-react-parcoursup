import type { Formation, Mode } from '../types'

export interface Filtres {
  texte: string
  mode: Mode | 'tous'
  publieesSeulement?: boolean // bonus 2 (voir ENONCE.md) : true = écarter les brouillons
}

// TODO TP2 : renvoyer les formations qui passent les deux filtres (avec formations.filter, qui crée un nouveau tableau)
// - mode : 'tous' = pas de filtre, sinon f.mode doit être égal à filtres.mode
// - texte : cherché dans l'intitulé, l'établissement ou la ville, sans tenir compte des majuscules ni des accents.
//   Pour enlever accents et majuscules : s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
export function filtrerFormations(formations: Formation[], filtres: Filtres): Formation[] {
  void filtres // évite l'erreur « paramètre inutilisé » tant que le TODO n'est pas fait : supprimez cette ligne
  return formations
}
