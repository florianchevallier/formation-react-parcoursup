import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuLogin from './d17-login-keycloak'

vi.mock('react-oidc-context', () => ({ useAuth: () => ({ isLoading: false, isAuthenticated: false }) }))

test('non connecté : le bouton et les quatre étapes du login', () => {
  render(<VisuLogin />)
  expect(screen.getByRole('button', { name: 'Se connecter' })).toBeInTheDocument()
  expect(screen.getByText(/Cliquez sur « Se connecter » \(ligne 23\)/)).toBeInTheDocument()
  expect(screen.getByText('Échange du code contre le jeton')).toBeInTheDocument()
})
