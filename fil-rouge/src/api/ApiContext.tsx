import { createContext, use, useMemo, type ReactNode } from 'react'
import { useAuth } from 'react-oidc-context'
import { API_URL } from './config'
import { creerFetchWrapper } from './fetchWrapper'
import { creerApi, type Api } from './formations'

// Le contexte joue le rôle de l'injection de dépendances : les composants demandent « une Api », les tests en fournissent une autre.
export const ApiContext = createContext<Api | null>(null)

export function ApiProvider({ children }: { children: ReactNode }) {
  const jeton = useAuth().user?.access_token
  const api = useMemo(() => creerApi(creerFetchWrapper(API_URL, () => jeton)), [jeton])
  // React 19 : <Context> s'utilise directement comme provider (plus besoin de .Provider)
  return <ApiContext value={api}>{children}</ApiContext>
}

export function useApi(): Api {
  const api = use(ApiContext)
  if (!api) throw new Error('useApi doit être appelé sous <ApiProvider>')
  return api
}
