import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuLogin from './d17-login-keycloak'

const auth = vi.hoisted(() => ({ value: {} as Record<string, unknown> }))
vi.mock('react-oidc-context', () => ({ useAuth: () => auth.value }))

const rien = async () => null
const jeton = `x.${btoa(JSON.stringify({ exp: 1956528000, realm_access: { roles: ['lecteur'] } }))}.s`

test('chaque bouton de la démo produit une étape', () => {
  auth.value = { isLoading: false, isAuthenticated: false, signinRedirect: rien }
  const { rerender } = render(<VisuLogin />)
  expect(screen.getByText('Cliquez sur « Se connecter ».')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
  expect(screen.getByText('Le clic sur « Se connecter » appelle auth.signinRedirect')).toBeInTheDocument()

  // Keycloak absent : la requête de configuration échoue
  auth.value = { isLoading: false, isAuthenticated: false, error: { message: 'Failed to fetch' }, signinRedirect: rien }
  rerender(<VisuLogin />)
  expect(screen.getByText(/auth.error.message = 'Failed to fetch'/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
  expect(screen.getByText('Le clic sur « Réessayer » appelle auth.signinRedirect')).toBeInTheDocument()
  expect(screen.getByText('La requête échoue')).toBeInTheDocument()

  auth.value = { isLoading: false, isAuthenticated: true, user: { access_token: jeton, profile: {} }, signinSilent: rien, signoutRedirect: rien }
  rerender(<VisuLogin />)
  fireEvent.click(screen.getByRole('button', { name: 'Renouveler maintenant' }))
  expect(screen.getByText('Le nouveau jeton arrive')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Se déconnecter' }))
  expect(screen.getByText('Le clic appelle auth.signoutRedirect')).toBeInTheDocument()
  fireEvent.click(screen.getByText('Contenu du jeton d’accès', { selector: 'summary' }))
  expect(screen.getByText(/aucun code React ne tourne/)).toBeInTheDocument()
})
