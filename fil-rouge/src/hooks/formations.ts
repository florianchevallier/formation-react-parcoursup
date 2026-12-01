import { formationsInitiales } from '../../../mock-api/data'
import type { Formation } from '../types'
import type { Etat } from './useChargement'

// TODO TP4 : charger les données depuis l'API au lieu du tableau de mock-api/data.ts.
// Dans chaque hook : const api = useApi(), puis renvoyer useChargement(clé, (signal) => api.…(…, signal)).
// - useFormations : clé 'formations', api.listerFormations(signal)
// - useFormation : une clé qui contient l'id (`formation/${id}`), api.lireFormation(id, signal)
// Les pages qui appellent ces hooks ne changent pas.
export function useFormations(): Etat<Formation[]> {
  return { statut: 'succes', donnees: formationsInitiales }
}

export function useFormation(id: string): Etat<Formation> {
  const formation = formationsInitiales.find((f) => f.id === id)
  if (formation === undefined) return { statut: 'erreur', erreur: new Error('Formation introuvable.') }
  return { statut: 'succes', donnees: formation }
}
