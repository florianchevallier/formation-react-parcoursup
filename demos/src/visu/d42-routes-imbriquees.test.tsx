import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuRoutesImbriquees from './d42-routes-imbriquees'

test('ouvrir le catalogue montre les deux niveaux de routes retenus', async () => {
  render(<VisuRoutesImbriquees />)
  fireEvent.click(screen.getByRole('link', { name: 'Catalogue' }))
  expect(await screen.findByText('Le routeur garde une route par niveau')).toBeInTheDocument()
  expect(screen.getByText(/niveau 1 : <Catalogue \/> \(ligne 86\)/)).toBeInTheDocument()

  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Toulouse' } })
  expect(await screen.findByText('Le select appelle setParams')).toBeInTheDocument()
})
