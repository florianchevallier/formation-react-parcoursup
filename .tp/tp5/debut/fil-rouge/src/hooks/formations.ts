import { useApi } from '../api/ApiContext'
import { useChargement } from './useChargement'

export function useFormations() {
  const api = useApi()
  return useChargement('formations', (signal) => api.listerFormations(signal))
}

export function useFormation(id: string) {
  const api = useApi()
  return useChargement(`formation/${id}`, (signal) => api.lireFormation(id, signal))
}
