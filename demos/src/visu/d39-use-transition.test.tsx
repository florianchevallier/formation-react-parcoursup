import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuTransition from './d39-use-transition'

test('chaque onglet, sans puis avec transition, et la case produisent leurs étapes', async () => {
  render(<VisuTransition />)
  fireEvent.click(screen.getByRole('button', { name: 'lent' }))
  expect(screen.getByText(/mise à jour urgente/)).toBeInTheDocument()
  expect(await screen.findByText('L’onglet « lent » s’affiche', { exact: false })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText('setAvecTransition(true)')).toBeInTheDocument()

  for (const onglet of ['contact', 'accueil', 'lent']) {
    fireEvent.click(screen.getByRole('button', { name: onglet }))
    expect(screen.getByText(`Le clic appelle choisir('${onglet}')`)).toBeInTheDocument()
    expect(screen.getByText(/c’est une transition/)).toBeInTheDocument()
    expect(await screen.findByText(`L’onglet « ${onglet} » s’affiche`, { exact: false }, { timeout: 3000 })).toBeInTheDocument()
  }

  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText('setAvecTransition(false)')).toBeInTheDocument()
})
