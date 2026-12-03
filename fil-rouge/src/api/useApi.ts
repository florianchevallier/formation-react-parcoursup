import { useMemo } from 'react'
import { requete } from './fetchWrapper'

// Les appels à l'API. useMemo : le même objet d'un rendu à l'autre,
// sinon les effets qui dépendent de api se relanceraient à chaque rendu.
// Pas encore de jeton : Keycloak arrive au TP6.
export function useApi() {
  return useMemo(
    () => ({
      get: <T>(chemin: string) => requete<T>(chemin),
      patch: <T>(chemin: string, data: unknown) =>
        requete<T>(chemin, { method: 'PATCH', body: JSON.stringify({ data }) }),
    }),
    [],
  )
}
