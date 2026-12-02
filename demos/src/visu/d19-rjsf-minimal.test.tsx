import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuRjsf from './d19-rjsf-minimal'

test('une saisie montre le champ du schéma, les données et la validation', () => {
  render(<VisuRjsf />)
  fireEvent.change(screen.getByLabelText(/Intitulé/), { target: { value: 'BTS' } })
  expect(screen.getByText(/Ce champ vient de la ligne 16/)).toBeInTheDocument()
  expect(screen.getByText(/Intitulé : ne doit pas faire moins de 5 caractères/)).toBeInTheDocument()
})
