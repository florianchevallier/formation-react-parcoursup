import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuMemo from './d36-memo-profiler'

test('une frappe refait classer sans memo, et plus du tout une fois mémoïsé', () => {
  render(<VisuMemo />)
  const champ = screen.getByRole('textbox')
  fireEvent.change(champ, { target: { value: 'a' } })
  expect(screen.getByText(/^classer : 1 appel, \d+ ms bloquées$/)).toBeInTheDocument()
  expect(screen.getByText('Classement redessiné : oui')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText(/La case change memoise/)).toBeInTheDocument()
  expect(screen.getByText(/AvecMemo vient d’apparaître/)).toBeInTheDocument()

  fireEvent.change(champ, { target: { value: 'ab' } })
  expect(screen.getByText('classer : 0 appel')).toBeInTheDocument()
  expect(screen.getByText('Classement redessiné : non')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: /Note minimale/ }))
  expect(screen.getByText(/Le clic appelle setNoteMin/)).toBeInTheDocument()
  expect(screen.getByText(/noteMin a changé/)).toBeInTheDocument()
})
