import { createContext, type ReactNode } from 'react'
import type { Api } from './formations'

// Le contexte joue le rôle de l'injection de dépendances : les composants demandent « une Api », les tests en fournissent une autre.
export const ApiContext = createContext<Api | null>(null)

export function ApiProvider({ children }: { children: ReactNode }) {
  // TODO TP4 : construire l'Api une seule fois avec useMemo : creerApi(creerFetchWrapper(API_URL, () => undefined))
  // (pas encore de connexion, donc pas de jeton : il arrive au TP6),
  // puis la fournir à tous les enfants : <ApiContext value={api}>{children}</ApiContext>
  return children
}

export function useApi(): Api {
  // TODO TP4 : lire le contexte avec use(ApiContext) ; s'il est vide (pas de <ApiProvider> au-dessus),
  // lever new Error('useApi doit être appelé sous <ApiProvider>'), sinon renvoyer l'Api.
  throw new Error('TODO TP4 : useApi')
}
