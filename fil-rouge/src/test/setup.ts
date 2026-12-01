import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { handlers, resetDb } from '../../../mock-api/handlers'

// Les mêmes handlers MSW que dans le navigateur
export const server = setupServer(...handlers)

// Pas de Keycloak dans les tests : chaque test choisit l'utilisateur via connecter() (voir utils.tsx)
vi.mock('react-oidc-context', () => ({ useAuth: vi.fn() }))

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers()
  resetDb()
})
afterAll(() => server.close())
