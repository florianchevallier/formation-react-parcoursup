import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuErreursNiveaux from './d43-error-element-niveaux'

test('la page avec son errorElement garde le menu', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React journalise l'erreur attrapée
  render(<VisuErreursNiveaux />)
  fireEvent.click(screen.getByRole('link', { name: 'Page avec son errorElement' }))
  expect(await screen.findByText('Seule la page est remplacée')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Accueil' })).toBeInTheDocument()
})
