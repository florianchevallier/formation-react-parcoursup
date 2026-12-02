import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuErreurs from './d15-error-element'

test('chaque geste de la démo produit ses étapes', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React journalise l'erreur attrapée
  render(<VisuErreurs />)

  fireEvent.click(screen.getByRole('link', { name: 'Accueil' }))
  expect(await screen.findByText('Le <Link to="/"> change l’URL')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: 'Composant qui plante' }))
  expect(await screen.findByText('Le routeur remonte jusqu’à l’errorElement le plus proche')).toBeInTheDocument()
  expect(screen.getByText(/ligne 17, qui affiche son message/)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Accueil' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Recommencer' }))
  expect(await screen.findByText("Le bouton appelle router.navigate('/')")).toBeInTheDocument()
  expect(screen.getAllByText('Tout va bien')).toHaveLength(2)

  fireEvent.click(screen.getByText('Réserve : un loader qui répond 404'))
  expect(screen.getByText('Le <details> s’ouvre ou se ferme')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Loader 404' }))
  expect(await screen.findByText('Le loader lance une réponse HTTP 404')).toBeInTheDocument()
  expect(screen.getByText(/la reconnaît comme une réponse HTTP/)).toBeInTheDocument()
})
