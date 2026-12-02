import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuRenouvellement from './d55-renouvellement'

const rien = () => () => {}
const events = { addAccessTokenExpiring: rien, addUserLoaded: rien, addSilentRenewError: rien }
vi.mock('react-oidc-context', () => ({ useAuth: () => ({ isAuthenticated: false, events }) }))

test('sans connexion, la garde est allumée, puis chaque étape cliquée allume ses lignes', () => {
  const { container } = render(<VisuRenouvellement />)
  const actives = () => [...container.querySelectorAll('.ligne.active')].map((l) => l.textContent).join('\n')
  expect(actives()).toContain('if (!auth.isAuthenticated)')

  const attendu: Record<string, string> = {
    'Connexion : un jeton de 120 secondes': 'setMaintenant(Date.now())',
    '60 s avant la fin : « bientôt expiré »': 'addAccessTokenExpiring',
    'Renouvellement silencieux': 'addUserLoaded',
    'En cas d’échec': 'addSilentRenewError',
  }
  for (const [nom, ligne] of Object.entries(attendu)) {
    fireEvent.click(screen.getByRole('button', { name: nom }))
    expect(actives()).toContain(ligne)
  }
})
