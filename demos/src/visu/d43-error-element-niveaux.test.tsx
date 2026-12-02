import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuErreursNiveaux from './d43-error-element-niveaux'

test('chaque geste de la démo produit ses étapes', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React journalise l'erreur attrapée
  render(<VisuErreursNiveaux />)

  fireEvent.click(screen.getByRole('link', { name: 'Accueil' }))
  expect(await screen.findByText('Le <Link to="/"> change l’URL')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: 'Page avec son errorElement' }))
  expect(await screen.findByText('Seule la page est remplacée')).toBeInTheDocument()
  expect(screen.getByText('Erreur lit l’exception avec useRouteError()')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Accueil' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: 'Page sans errorElement' }))
  expect(await screen.findByText('L’errorElement de la racine remplace tout ce qu’elle dessinait')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Accueil' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Recommencer' }))
  expect(await screen.findByText("Le bouton appelle router.navigate('/')")).toBeInTheDocument()
})
