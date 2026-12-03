import { act, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { rendreApp } from '../test/utils'

describe('TP4 bonus', () => {
  it('bonus 2 : l’en-tête signale la perte de connexion', async () => {
    rendreApp('/')
    await screen.findByRole('navigation', { name: 'Navigation principale' })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    const enLigne = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    act(() => {
      window.dispatchEvent(new Event('offline'))
    })
    expect(screen.getByRole('status')).toHaveTextContent('Hors ligne')
    enLigne.mockReturnValue(true)
    act(() => {
      window.dispatchEvent(new Event('online'))
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
