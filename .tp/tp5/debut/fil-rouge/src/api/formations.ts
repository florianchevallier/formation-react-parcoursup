import type { Formation, SchemaFormulaire } from '../types'
import type { FetchWrapper } from './fetchWrapper'

// Kinto enveloppe toujours la réponse dans { data } : chaque méthode renvoie directement ce qu'il y a dedans
interface Kinto<T> {
  data: T
}

export function creerApi(http: FetchWrapper) {
  return {
    async listerFormations(signal?: AbortSignal) {
      const reponse = await http.get<Kinto<Formation[]>>('/formations/records', signal)
      return reponse.data
    },

    async lireFormation(id: string, signal?: AbortSignal) {
      const reponse = await http.get<Kinto<Formation>>(`/formations/records/${encodeURIComponent(id)}`, signal)
      return reponse.data
    },

    async modifierFormation(id: string, modifs: Partial<Formation>) {
      const reponse = await http.patch<Kinto<Formation>>(`/formations/records/${encodeURIComponent(id)}`, { data: modifs })
      return reponse.data
    },

    async lireSchema(id: string, signal?: AbortSignal) {
      const reponse = await http.get<Kinto<SchemaFormulaire>>(`/schemas/records/${encodeURIComponent(id)}`, signal)
      return reponse.data
    },
  }
}

export type Api = ReturnType<typeof creerApi>
