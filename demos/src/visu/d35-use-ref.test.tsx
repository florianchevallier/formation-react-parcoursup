import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuUseRef from './d35-use-ref'

test('chaque geste et chaque seconde du chronomètre produisent une étape', () => {
  vi.useFakeTimers()
  render(<VisuUseRef />)
  const bouton = (name: string) => screen.getByRole('button', { name })

  fireEvent.click(bouton('Mettre le focus dans le champ'))
  expect(screen.getByText('champ.current : <input>')).toBeInTheDocument()

  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'abc' } })
  expect(screen.getByText("champ.current.value : 'abc'")).toBeInTheDocument()

  fireEvent.click(bouton('Démarrer'))
  expect(screen.getByText(/^timer\.current : \d+$/)).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(1000))
  expect(screen.getByText('secondes : 0 → 1')).toBeInTheDocument()

  fireEvent.click(bouton('Démarrer'))
  expect(screen.getByText(/le garde sort tout de suite/)).toBeInTheDocument()

  fireEvent.click(bouton('Remettre à zéro'))
  expect(screen.getByText('secondes : 1 → 0')).toBeInTheDocument()
  expect(screen.getByText(/l’intervalle tourne toujours/)).toBeInTheDocument()

  fireEvent.click(bouton('Arrêter'))
  expect(screen.getByText('timer.current : undefined')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText(/Aucun intervalle ne tournait/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText(/React appelle DemoUseRef pour la première fois/)).toBeInTheDocument()
  vi.useRealTimers()
})
