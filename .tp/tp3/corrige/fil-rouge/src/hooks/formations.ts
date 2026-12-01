import { formationsInitiales } from '../../../mock-api/data'
import type { Formation } from '../types'

// Le résultat d'un chargement : en cours, réussi ou en erreur.
type Etat<T> = { statut: 'chargement' } | { statut: 'succes'; donnees: T } | { statut: 'erreur'; erreur: Error }

// Les données, en clair : le tableau de mock-api/data.ts, donc toujours « succes ».
// Au TP4, ces deux hooks chargeront les données depuis l'API : les pages qui les appellent ne changeront pas.
export function useFormations(): Etat<Formation[]> {
  return { statut: 'succes', donnees: formationsInitiales }
}

export function useFormation(id: string): Etat<Formation> {
  const formation = formationsInitiales.find((f) => f.id === id)
  if (formation === undefined) return { statut: 'erreur', erreur: new Error('Formation introuvable.') }
  return { statut: 'succes', donnees: formation }
}
