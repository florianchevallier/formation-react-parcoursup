import { act, renderHook, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useChargement } from '../hooks/useChargement'
import { rendreApp } from '../test/utils'

describe('TP4 bonus', () => {
  it('bonus 1 : recharger() relance le chargement après une erreur', async () => {
    const charger = vi.fn().mockRejectedValueOnce(new Error('panne')).mockResolvedValueOnce('ok')
    const { result } = renderHook(() => useChargement('cle', charger))
    await waitFor(() => expect(result.current.statut).toBe('erreur'))
    act(() => result.current.recharger())
    expect(result.current.statut).toBe('chargement')
    await waitFor(() => expect(result.current).toMatchObject({ statut: 'succes', donnees: 'ok' }))
    expect(charger).toHaveBeenCalledTimes(2)
  })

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
