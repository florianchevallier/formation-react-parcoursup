import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import DemoUseRef from './d35-use-ref'

it('garde un seul intervalle après deux démarrages et le nettoie au démontage', () => {
  vi.useFakeTimers()
  try {
    const { unmount } = render(<DemoUseRef />)
    const demarrer = screen.getByRole('button', { name: 'Démarrer' })
    fireEvent.click(demarrer)
    fireEvent.click(demarrer)
    expect(vi.getTimerCount()).toBe(1)
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByText('Chronomètre : 1 s')).toBeInTheDocument()
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  } finally {
    vi.useRealTimers()
  }
})
