import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuValidation from './d53-rjsf-validation'

test('une fin avant le début déclenche addError', () => {
  render(<VisuValidation />)
  fireEvent.change(screen.getByLabelText(/Début/), { target: { value: '2026-12-10' } })
  fireEvent.change(screen.getByLabelText(/Fin/), { target: { value: '2026-12-01' } })
  expect(screen.getByText(/est vrai : addError pose le message/)).toBeInTheDocument()
})
