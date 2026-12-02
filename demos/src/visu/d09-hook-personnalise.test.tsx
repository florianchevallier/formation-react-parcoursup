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
    fireEvent.click(screen.getByRole('button', { name: 'Remonter l’horloge B' }))
    expect(screen.getByText(/B remontée : nouvel appel de useHeure/)).toBeInTheDocument()
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})

test('changer le mode raconte le choix, l’annulation, le fetch puis la réponse', async () => {
  // Comme le vrai fetch : une requête annulée échoue
  vi.stubGlobal('fetch', (_: string, { signal }: { signal: AbortSignal }) =>
    Promise.resolve().then(() =>
      signal.aborted
        ? Promise.reject(new Error('aborted'))
        : { ok: true, json: () => Promise.resolve({ data: [{ id: 'a', intitule: 'BTS', mode: 'initiale' }] }) },
    ),
  )
  try {
    render(<VisuHook />)
    fireEvent.change(screen.getByRole('combobox', { name: 'Mode' }), { target: { value: 'initiale' } })
    expect(screen.getByText(/Vous choisissez « initiale »/)).toBeInTheDocument()
    expect(screen.getByText(/Le nouvel effet lance fetch/)).toBeInTheDocument()
    expect(await screen.findByText(/La réponse arrive/)).toBeInTheDocument()
  } finally {
    vi.unstubAllGlobals()
  }
})
