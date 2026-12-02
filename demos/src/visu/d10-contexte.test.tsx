import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuContexte from './d10-contexte'

test('changer de rôle montre le nouvel objet et le bouton qui lit le contexte', () => {
  render(<VisuContexte />)
  fireEvent.click(screen.getByRole('button', { name: /Changer de rôle/ }))
  expect(screen.getByText("{ nom: 'Camille', role: 'gestionnaire' }")).toBeInTheDocument()
  expect(screen.getByText(/actif \(role vaut gestionnaire\)/)).toBeInTheDocument()
  expect(screen.getAllByRole('button', { name: 'Modifier' }).every((b) => !(b as HTMLButtonElement).disabled)).toBe(true)
})
