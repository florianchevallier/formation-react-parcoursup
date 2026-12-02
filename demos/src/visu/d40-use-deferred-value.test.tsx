import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuDeferred from './d40-use-deferred-value'

test('la frappe sans puis avec useDeferredValue, et la case dans les deux sens, produisent leurs étapes', async () => {
  render(<VisuDeferred />)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'to' } })
  expect(screen.getByText('Un seul rendu, d’un bloc')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText('setDifferer(true)')).toBeInTheDocument()

  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'tou' } })
  expect(screen.getByText("recherche = 'tou'")).toBeInTheDocument()
  expect(await screen.findByText('La liste rattrape le champ')).toBeInTheDocument()
  expect(screen.getByText("liste = 'tou'")).toBeInTheDocument()

  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText('setDifferer(false)')).toBeInTheDocument()
})
