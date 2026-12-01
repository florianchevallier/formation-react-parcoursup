import type { Formation, Mode } from '../types'

export interface Filtres {
  texte: string
  mode: Mode | 'tous'
  publieesSeulement?: boolean // bonus 2
}

// Enlève accents et majuscules : « Génie » devient « genie »
function simplifier(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

// Une formation est gardée si elle passe les trois filtres
function garder(f: Formation, filtres: Filtres): boolean {
  if (filtres.mode !== 'tous' && f.mode !== filtres.mode) return false
  if (filtres.publieesSeulement && f.statut !== 'publiee') return false
  const recherche = simplifier(filtres.texte.trim())
  const ouChercher = simplifier(f.intitule + ' ' + f.etablissement + ' ' + f.ville)
  return ouChercher.includes(recherche)
}

// Fonction pure : renvoie un nouveau tableau, ne modifie pas celui reçu
export function filtrerFormations(formations: Formation[], filtres: Filtres): Formation[] {
  return formations.filter((f) => garder(f, filtres))
}
