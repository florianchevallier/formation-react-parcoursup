import { createContext, use, useMemo, type ReactNode } from 'react'
import { API_URL } from './config'
import { creerFetchWrapper } from './fetchWrapper'
import { creerApi, type Api } from './formations'

// Le contexte joue le rôle de l'injection de dépendances : les composants demandent « une Api », les tests en fournissent une autre.
export const ApiContext = createContext<Api | null>(null)

export function ApiProvider({ children }: { children: ReactNode }) {
  // Pas encore de connexion : aucun jeton. Au TP6, le jeton viendra de Keycloak (useAuth).
  const api = useMemo(() => creerApi(creerFetchWrapper(API_URL, () => undefined)), [])
  // React 19 : <Context> s'utilise directement comme provider (plus besoin de .Provider)
  return <ApiContext value={api}>{children}</ApiContext>
}

export function useApi(): Api {
  const api = use(ApiContext)
  if (!api) throw new Error('useApi doit être appelé sous <ApiProvider>')
  return api
}
