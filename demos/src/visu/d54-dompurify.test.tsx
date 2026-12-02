import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuDomPurify from './d54-dompurify'

test('une saisie montre ce que DOMPurify a retiré', () => {
  render(<VisuDomPurify />)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '<b onclick="x()">gras</b>' } })
  expect(screen.getByText(/setHtml \(ligne 19\)/)).toBeInTheDocument()
  expect(screen.getByText('attribut onclick')).toBeInTheDocument()
})
