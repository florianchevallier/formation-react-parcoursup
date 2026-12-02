import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuUseRef from './d35-use-ref'

test('le 2e clic sur Démarrer est arrêté par le garde, et le démontage nettoie l’intervalle', () => {
  render(<VisuUseRef />)
  const demarrer = screen.getByRole('button', { name: 'Démarrer' })
  fireEvent.click(demarrer)
  expect(screen.getByText(/^timer\.current : \d+$/)).toBeInTheDocument()
  fireEvent.click(demarrer)
  expect(screen.getByText(/le garde sort tout de suite/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText(/clearInterval arrête l’intervalle n° \d+/)).toBeInTheDocument()
})
