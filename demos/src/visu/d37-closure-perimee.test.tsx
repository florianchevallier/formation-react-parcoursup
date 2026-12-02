import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import VisuClosure from './d37-closure-perimee'

test('le timer bloqué voit toujours 0, et le setTimeout garde le message du clic', () => {
  vi.useFakeTimers()
  try {
    render(<VisuClosure />)
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getByText('vue par la fonction : valeur = 0 → setValeur(0 + 1)')).toBeInTheDocument()
    expect(screen.getByText('React passe v = 2 → renvoie 3')).toBeInTheDocument()

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'salut' } })
    expect(screen.getByText(/La frappe appelle setMessage/)).toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'bonjour' } })

    fireEvent.click(screen.getByRole('button', { name: /Afficher dans 3 s/ }))
    expect(screen.getByText("message vu par la fonction : 'bonjour'")).toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'au revoir' } })
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getByText('Message au moment du clic : bonjour')).toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})
