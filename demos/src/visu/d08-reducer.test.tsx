import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuReducer from './d08-reducer'

test('un clic montre l’action, la branche du reducer et la nouvelle liste', () => {
  render(<VisuReducer />)
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))
  expect(screen.getByText("{ type: 'ajouter', nom: 'Vœu 1' }")).toBeInTheDocument()
  expect(screen.getByText(/ligne 17/)).toBeInTheDocument()
  expect(screen.getByText((_, el) => el?.textContent === "après : [{ id: 1, nom: 'Vœu 1', confirme: false }]")).toBeInTheDocument()

  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText(/ligne 19/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Vider' }))
  expect(screen.getByText(/ligne 21/)).toBeInTheDocument()
  expect(screen.getByText((_, el) => el?.textContent === 'après : []')).toBeInTheDocument()
})
