import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuValidation from './d53-rjsf-validation'

test('chaque champ et « Valider » produisent une étape ; une fin avant le début déclenche addError', () => {
  render(<VisuValidation />)
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
  expect(screen.getByText(/le formulaire n’est pas envoyé/)).toBeInTheDocument()

  fireEvent.change(screen.getByLabelText(/Code UAI/), { target: { value: '0310000A' } })
  expect(screen.getByText('Vous modifiez « Code UAI »')).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText(/Début/), { target: { value: '2026-12-10' } })
  expect(screen.getByText('Vous modifiez « Début »')).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText(/Fin/), { target: { value: '2026-12-01' } })
  expect(screen.getByText(/est vrai : addError pose le message/)).toBeInTheDocument()

  fireEvent.change(screen.getByLabelText(/Fin/), { target: { value: '2026-12-20' } })
  fireEvent.click(screen.getByRole('button', { name: 'Valider' }))
  expect(screen.getByText(/la démo ne passe pas d’onSubmit/)).toBeInTheDocument()
})
