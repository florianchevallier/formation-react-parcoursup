import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuHook from './d09-hook-personnalise'

test('chaque horloge a son intervalle, et démonter B ne touche pas A', () => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', () => new Promise(() => {})) // la liste des formations n'est pas testée ici
  try {
    render(<VisuHook />)
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByText(/Horloge A : intervalle n° \d+, 2 tic\(s\)/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Démonter l’horloge B' }))
    expect(screen.getByText(/B démontée : React appelle son nettoyage/)).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByText(/Horloge A : intervalle n° \d+, 3 tic\(s\)/)).toBeInTheDocument()
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})
