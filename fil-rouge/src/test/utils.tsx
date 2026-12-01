import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Suspense } from 'react'
import { useAuth, type AuthContextProps } from 'react-oidc-context'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { vi } from 'vitest'
import { ApiProvider } from '../api/ApiContext'
import { routes } from '../router'

/** Fabrique un JWT non signé avec les rôles Keycloak voulus (suffisant pour le front). */
export function jetonFactice(roles: string[]) {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
  return `${b64({ alg: 'none' })}.${b64({ preferred_username: 'camille', realm_access: { roles } })}.signature`
}

/** Simule useAuth() : `roles` absent = utilisateur non connecté. */
export function connecter(roles?: string[]) {
  const auth = {
    isLoading: false,
    isAuthenticated: roles !== undefined,
    user: roles ? { access_token: jetonFactice(roles), profile: { preferred_username: 'camille' } } : null,
    signinRedirect: vi.fn(() => Promise.resolve()),
    signoutRedirect: vi.fn(() => Promise.resolve()),
  }
  vi.mocked(useAuth).mockReturnValue(auth as unknown as AuthContextProps)
  return auth
}

/** Monte toute l'application (routes réelles) sur l'URL donnée. */
export function rendreApp(url: string, { roles }: { roles?: string[] } = {}) {
  const auth = connecter(roles)
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  const utils = render(
    <ApiProvider>
      <Suspense fallback={<p>Chargement…</p>}>
        <RouterProvider router={router} />
      </Suspense>
    </ApiProvider>,
  )
  return { ...utils, user: userEvent.setup(), router, auth }
}
