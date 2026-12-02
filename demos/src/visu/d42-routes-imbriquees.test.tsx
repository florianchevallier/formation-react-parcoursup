import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuRoutesImbriquees from './d42-routes-imbriquees'

test('chaque geste de la démo produit ses étapes', async () => {
  render(<VisuRoutesImbriquees />)
  fireEvent.click(screen.getByRole('link', { name: 'Catalogue' }))
  expect(await screen.findByText('Le routeur garde une route par niveau')).toBeInTheDocument()
  expect(screen.getByText(/niveau 1 : <Catalogue \/> \(ligne 86\)/)).toBeInTheDocument()

  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Toulouse' } })
  expect(await screen.findByText('Le select appelle setParams')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: 'BTS SIO' }))
  expect(await screen.findByText(/niveau 2 : <Fiche \/>, id = f1/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))
  expect(await screen.findByText(/Fermer appelle navigate/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: 'BTS SIO' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Accueil sans historique' }))
  expect(await screen.findByText(/La nouvelle URL remplace la dernière entrée/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: 'Accueil' }))
  expect(await screen.findByText('Le clic sur « Accueil »')).toBeInTheDocument()
})
