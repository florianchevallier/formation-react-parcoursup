import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuRenouvellement from './d55-renouvellement'

const rien = () => () => {}
const events = { addAccessTokenExpiring: rien, addUserLoaded: rien, addSilentRenewError: rien }
vi.mock('react-oidc-context', () => ({ useAuth: () => ({ isAuthenticated: false, events }) }))

test('sans connexion, une étape cliquée allume sa ligne', () => {
  const { container } = render(<VisuRenouvellement />)
  fireEvent.click(screen.getByRole('button', { name: 'Renouvellement silencieux' }))
  expect(container.querySelector('.ligne.active')?.textContent).toContain('addUserLoaded')
})
