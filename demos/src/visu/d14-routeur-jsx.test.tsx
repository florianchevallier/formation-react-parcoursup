import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuRouteur from './d14-routeur-jsx'

test('un lien montre la route choisie, ses paramètres et l’élément affiché dans l’Outlet', async () => {
  render(<VisuRouteur />)
  expect(screen.getByText(/Cliquez sur les liens du Layout/)).toBeInTheDocument()
  await act(async () => fireEvent.click(screen.getByRole('link', { name: 'Détail BTS SIO' })))
  expect(screen.getByText('Le routeur cherche la route de /formations/initiale/bts/f1')).toBeInTheDocument()
  expect(screen.getByText("mode = 'initiale' · type = 'bts' · id = 'f1'")).toBeInTheDocument()
  expect(screen.getByText('<Detail />')).toBeInTheDocument()
})
