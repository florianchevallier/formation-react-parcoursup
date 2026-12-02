import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuEffectEvent from './d41-use-effect-event'

test('changer de thème ne relance pas l’effet, vider le journal remet les connexions à zéro', () => {
  render(<VisuEffectEvent />)
  fireEvent.click(screen.getByRole('button', { name: 'Passer en thème sombre' }))
  expect(screen.getByText('theme n’est pas une dépendance de l’effet')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Vider le journal' }))
  expect(screen.getByText('Connexions : 0')).toBeInTheDocument()
})
