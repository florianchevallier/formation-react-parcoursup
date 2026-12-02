import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuRjsf from './d19-rjsf-minimal'

test('chaque champ, chaque bouton radio et « Créer » produisent une étape', () => {
  render(<VisuRjsf />)
  fireEvent.click(screen.getByRole('button', { name: 'Créer' }))
  expect(screen.getByText(/AJV trouve 2 erreur\(s\)/)).toBeInTheDocument()

  fireEvent.change(screen.getByLabelText(/Intitulé/), { target: { value: 'BTS' } })
  expect(screen.getByText(/à partir de la ligne 16 du schéma/)).toBeInTheDocument()
  expect(screen.getByText(/Intitulé : ne doit pas faire moins de 5 caractères/)).toBeInTheDocument()

  const saisies: [HTMLElement, string, number][] = [
    [screen.getByLabelText(/Places/), '30', 17],
    [screen.getByLabelText(/Courriel/), 'a@b.fr', 19],
  ]
  for (const [champ, valeur, ligne] of saisies) {
    fireEvent.change(champ, { target: { value: valeur } })
    expect(screen.getByText(new RegExp(`à partir de la ligne ${ligne} du schéma`))).toBeInTheDocument()
  }
  fireEvent.click(screen.getByLabelText('Apprentissage'))
  expect(screen.getByText(/à partir de la ligne 18 du schéma/)).toBeInTheDocument()
  fireEvent.click(screen.getByLabelText('Formation initiale'))
  expect(screen.getByText(/"mode": "initiale"/)).toBeInTheDocument()

  fireEvent.change(screen.getByLabelText(/Intitulé/), { target: { value: 'BTS SIO' } })
  fireEvent.click(screen.getByRole('button', { name: 'Créer' }))
  expect(screen.getByText(/RJSF appelle onSubmit/)).toBeInTheDocument()
})
