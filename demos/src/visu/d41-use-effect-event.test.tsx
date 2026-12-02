import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import VisuEffectEvent from './d41-use-effect-event'

afterEach(() => vi.useRealTimers())

// En async : le MutationObserver qui repère le message rappelle la page dans une microtâche
const attendre = (ms: number) => act(async () => vi.advanceTimersByTime(ms))

test('chaque bouton et chaque tic du minuteur produisent leurs étapes', async () => {
  vi.useFakeTimers()
  render(<VisuEffectEvent />)
  await attendre(2000)
  expect(screen.getByText("« Message reçu dans #general », theme = 'clair'")).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Passer en thème sombre' }))
  expect(screen.getByText('theme n’est pas une dépendance de l’effet')).toBeInTheDocument()
  await attendre(2000)
  expect(screen.getByText("« Message reçu dans #general », theme = 'sombre'")).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Changer de salon' }))
  expect(screen.getByText('D’abord le nettoyage, puis l’effet')).toBeInTheDocument()
  await attendre(2000)
  await attendre(2000)
  expect(screen.getByText("« Message reçu dans #formation », theme = 'sombre'")).toBeInTheDocument()
  expect(screen.getByText('2 messages depuis le clic.')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Vider le journal' }))
  expect(screen.getByText('Le clic appelle setLignes([])')).toBeInTheDocument()
  expect(screen.getByText('Connexions : 0')).toBeInTheDocument()
})
