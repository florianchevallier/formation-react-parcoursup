import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuDomPurify from './d54-dompurify'

test('premier rendu : les retraits du texte piégé ; une saisie (le seul contrôle) montre ce que DOMPurify a retiré', () => {
  render(<VisuDomPurify />)
  expect(screen.getByText('balise <script>')).toBeInTheDocument()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '<b onclick="x()">gras</b>' } })
  expect(screen.getByText(/setHtml \(ligne 19\)/)).toBeInTheDocument()
  expect(screen.getByText('attribut onclick')).toBeInTheDocument()
})
