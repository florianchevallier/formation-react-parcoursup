import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuJwt from './d52-jwt-anatomie'

vi.mock('react-oidc-context', () => ({ useAuth: () => ({ isAuthenticated: false }) }))

test('cliquer sur exp montre la date lisible', () => {
  render(<VisuJwt />)
  fireEvent.click(screen.getByRole('button', { name: 'exp' }))
  expect(screen.getByText(/1956528000 → 01\/01\/2032/)).toBeInTheDocument()
})
