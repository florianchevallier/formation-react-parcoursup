import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuTransition from './d39-use-transition'

test('sans transition, le clic sur « lent » montre le rendu bloquant puis l’onglet affiché', async () => {
  render(<VisuTransition />)
  fireEvent.click(screen.getByRole('button', { name: 'lent' }))
  expect(screen.getByText(/mise à jour urgente/)).toBeInTheDocument()
  expect(await screen.findByText('L’onglet « lent » s’affiche', { exact: false })).toBeInTheDocument()
})
