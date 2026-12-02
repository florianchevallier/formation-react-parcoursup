import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuErreurs from './d15-error-element'

test('le composant qui plante : la racine attrape l’erreur, PageErreur l’affiche', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React journalise l'erreur attrapée
  render(<VisuErreurs />)
  fireEvent.click(screen.getByRole('link', { name: 'Composant qui plante' }))
  expect(await screen.findByText('Le routeur remonte jusqu’à l’errorElement le plus proche')).toBeInTheDocument()
  expect(screen.getByText(/ligne 17, qui affiche son message/)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Accueil' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Recommencer' }))
  expect(await screen.findByText('Tout va bien')).toBeInTheDocument()
})
