import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuProtectedRoute from './d18-protected-route'

vi.mock('react-oidc-context', () => ({ useAuth: () => ({ isLoading: false, isAuthenticated: false }) }))

test('non connecté : la garde s’arrête à « Connecté ? »', async () => {
  render(<VisuProtectedRoute />)
  fireEvent.click(screen.getByRole('link', { name: 'Modifier' }))
  expect(await screen.findByText(/Non : la garde affiche/)).toBeInTheDocument()
})
