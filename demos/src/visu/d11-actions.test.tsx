import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuActions from './d11-actions'

test('la frappe, puis chaque envoi (trop court, valide) produisent leurs étapes', async () => {
  render(<VisuActions />)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ab' } })
  expect(screen.getByText('La frappe ne passe pas par React')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect(screen.getByText("intitule = 'ab'")).toBeInTheDocument()
  expect(await screen.findByText("etat = { erreur: 'Intitulé trop court' }", {}, { timeout: 2000 })).toBeInTheDocument()
  expect(screen.getByText("champ avant : 'ab' · après : ''")).toBeInTheDocument()

  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'BTS SIO' } })
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect(await screen.findByText("etat = { message: '« BTS SIO » enregistré' }", {}, { timeout: 2000 })).toBeInTheDocument()
})
