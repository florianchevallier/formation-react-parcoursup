import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuProtectedRoute from './d18-protected-route'

const auth = vi.hoisted(() => ({ value: {} as Record<string, unknown> }))
vi.mock('react-oidc-context', () => ({ useAuth: () => auth.value }))

const jeton = `x.${btoa(JSON.stringify({ realm_access: { roles: ['lecteur'] } }))}.s`

test('non connecté : chaque lien produit une étape, la garde s’arrête à « Connecté ? »', async () => {
  auth.value = { isLoading: false, isAuthenticated: false }
  render(<VisuProtectedRoute />)
  expect(screen.getByText('Cliquez sur « Consulter » ou « Modifier ».')).toBeInTheDocument()
  for (const nom of ['Accueil', 'Consulter', 'Modifier']) {
    await act(async () => fireEvent.click(screen.getByRole('link', { name: nom })))
    expect(screen.getByText(`Le clic sur le Link « ${nom} »`)).toBeInTheDocument()
  }
  expect(screen.getByText(/Non : la garde rend/)).toBeInTheDocument()
})

test('lecteur connecté : Consulter passe, Modifier est refusé', async () => {
  auth.value = { isLoading: false, isAuthenticated: true, user: { access_token: jeton } }
  render(<VisuProtectedRoute />)
  await act(async () => fireEvent.click(screen.getByRole('link', { name: 'Consulter' })))
  expect(screen.getByText('Oui : ProtectedRoute rend l’élément protégé')).toBeInTheDocument()
  await act(async () => fireEvent.click(screen.getByRole('link', { name: 'Modifier' })))
  expect(screen.getByText('Non : « Accès refusé »')).toBeInTheDocument()
})
