import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuActions from './d11-actions'

test('un intitulé trop court montre le FormData, l’état renvoyé et le champ vidé', async () => {
  render(<VisuActions />)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ab' } })
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect(screen.getByText("intitule = 'ab'")).toBeInTheDocument()
  expect(await screen.findByText("etat = { erreur: 'Intitulé trop court' }", {}, { timeout: 2000 })).toBeInTheDocument()
  expect(screen.getByText("champ avant : 'ab' · après : ''")).toBeInTheDocument()
})
