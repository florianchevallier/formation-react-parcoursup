import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuContexteDecoupe from './d38-contexte-decoupe'

test('changer le thème redessine le lecteur du contexte unique, pas celui du contexte découpé', () => {
  render(<VisuContexteDecoupe />)
  fireEvent.click(screen.getByRole('button', { name: 'Changer le thème' }))
  expect(screen.getByText("Lit seulement l'utilisateur (camille), contexte unique :", { exact: false })).toHaveTextContent(': 2 rendu(s)')
  expect(screen.getByText("Lit seulement l'utilisateur (camille), contexte découpé :", { exact: false })).toHaveTextContent(': 1 rendu(s)')
  expect(screen.getByText(/UtilisateurContext n’a pas changé et memo/)).toBeInTheDocument()
})
