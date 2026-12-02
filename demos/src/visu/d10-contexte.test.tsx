import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuContexte from './d10-contexte'

test('changer de rôle montre le nouvel objet, et cliquer sur un Modifier actif dit qu’aucune ligne ne s’exécute', () => {
  render(<VisuContexte />)
  fireEvent.click(screen.getByRole('button', { name: /Changer de rôle/ }))
  expect(screen.getByText("{ nom: 'Camille', role: 'gestionnaire' }")).toBeInTheDocument()
  expect(screen.getByText(/actif \(role vaut gestionnaire\)/)).toBeInTheDocument()
  const modifier = screen.getAllByRole('button', { name: 'Modifier' })
  expect(modifier.every((b) => !(b as HTMLButtonElement).disabled)).toBe(true)

  fireEvent.click(modifier[0])
  expect(screen.getByText(/la prop role reçue de Fiche/)).toBeInTheDocument()
  fireEvent.click(modifier[1])
  expect(screen.getByText(/le role lu dans le contexte/)).toBeInTheDocument()
})
