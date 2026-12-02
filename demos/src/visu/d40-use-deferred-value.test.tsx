import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuDeferred from './d40-use-deferred-value'

test('avec useDeferredValue, la frappe montre le rendu rapide puis la liste qui rattrape le champ', async () => {
  render(<VisuDeferred />)
  fireEvent.click(screen.getByRole('checkbox'))
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'tou' } })
  expect(screen.getByText("recherche = 'tou'")).toBeInTheDocument()
  expect(await screen.findByText('La liste rattrape le champ')).toBeInTheDocument()
  expect(screen.getByText("liste = 'tou'")).toBeInTheDocument()
})
