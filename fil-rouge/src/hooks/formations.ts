import { formationsInitiales } from '../../../mock-api/data'
import type { Etat, Formation } from '../types'

// TODO TP4 : remplacer le tableau par api.listerFormations dans un effet.
// Pour le détail, annuler la requête précédente quand id change.
export function useFormations(): Etat<Formation[]> {
  return { statut: 'succes', donnees: formationsInitiales }
}

export function useFormation(id: string): Etat<Formation> {
  const formation = formationsInitiales.find((f) => f.id === id)
  if (formation === undefined) return { statut: 'erreur', erreur: new Error('Formation introuvable.') }
  return { statut: 'succes', donnees: formation }
}
