import { useMemo } from 'react'
import { useAuth } from 'react-oidc-context'
import { requete } from './fetchWrapper'

// Les appels à l'API, avec le jeton de la session. useMemo : le même objet tant que le jeton ne change pas,
// sinon les effets qui dépendent de api se relanceraient à chaque rendu.
export function useApi() {
  const jeton = useAuth().user?.access_token
  return useMemo(
    () => ({
      get: <T>(chemin: string) => requete<T>(chemin, {}, jeton),
      patch: <T>(chemin: string, data: unknown) =>
        requete<T>(chemin, { method: 'PATCH', body: JSON.stringify({ data }) }, jeton),
    }),
    [jeton],
  )
}
