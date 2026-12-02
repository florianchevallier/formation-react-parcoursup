import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuJwt from './d52-jwt-anatomie'

vi.mock('react-oidc-context', () => ({ useAuth: () => ({ isAuthenticated: false }) }))

test('cliquer sur exp montre la date lisible', () => {
  render(<VisuJwt />)
  fireEvent.click(screen.getByRole('button', { name: 'exp' }))
  expect(screen.getByText(/1956528000 → 01\/01\/2032/)).toBeInTheDocument()
})

test('chaque champ cliqué allume des lignes et produit une étape', () => {
  const { container } = render(<VisuJwt />)
  for (const bouton of screen.getAllByRole('button')) {
    fireEvent.click(bouton)
    expect(screen.getByText(/split\('\.'\) coupe le jeton en trois/)).toBeInTheDocument()
    // signature : split seul ; un champ : split, decoder (2 lignes) et sa ligne dans EXEMPLE
    expect(container.querySelectorAll('.ligne.active').length).toBe(bouton.textContent === 'signature' ? 1 : 4)
  }
})
