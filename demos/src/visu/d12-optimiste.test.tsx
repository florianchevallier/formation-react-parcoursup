import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuOptimiste from './d12-optimiste'

test('un refus du serveur montre la valeur optimiste puis le retour à la vraie valeur', async () => {
  render(<VisuOptimiste />)
  fireEvent.click(screen.getByRole('checkbox', { name: 'Le serveur refuse' }))
  fireEvent.click(screen.getByRole('button', { name: 'Mettre en favori' }))
  expect(screen.getByText('favoriAffiche = true')).toBeInTheDocument()
  expect(await screen.findByText('Le serveur refuse', { selector: 'strong' }, { timeout: 2000 })).toBeInTheDocument()
  expect(screen.getByText('favoriAffiche = false')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Mettre en favori' })).toBeInTheDocument()
})
