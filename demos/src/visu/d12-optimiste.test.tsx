import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuOptimiste from './d12-optimiste'

test('la case, un clic accepté, un clic refusé et un clic pendant l’attente produisent leurs étapes', async () => {
  render(<VisuOptimiste />)
  fireEvent.click(screen.getByRole('button', { name: 'Mettre en favori' }))
  expect(screen.getByText('favoriAffiche = true')).toBeInTheDocument()
  expect(await screen.findByText('Le serveur accepte : setFavori(true)', {}, { timeout: 2000 })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('checkbox', { name: 'Le serveur refuse' }))
  expect(screen.getByText('setRefuser(true)')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'En favori' }))
  fireEvent.click(screen.getByRole('button', { name: 'Mettre en favori' }))
  expect(await screen.findByText(/1 clic de plus pendant l’attente/)).toBeInTheDocument()
  expect(await screen.findByText('Le serveur refuse', { selector: 'strong' }, { timeout: 3000 })).toBeInTheDocument()
  expect(screen.getByText('favoriAffiche = true')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'En favori' })).toBeInTheDocument()
})
