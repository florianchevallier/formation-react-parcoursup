import { act, renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { useChargement } from '../hooks/useChargement'

it('garde B affichée quand la promesse de A ignore l’annulation et répond après B', async () => {
  const reponses = new Map<string, (valeur: string) => void>()
  const { result, rerender } = renderHook(
    (id) => useChargement(id, () => new Promise<string>((resolve) => reponses.set(id, resolve))),
    { initialProps: 'A' },
  )
  rerender('B')
  await act(async () => reponses.get('B')!('Formation B'))
  expect(result.current).toMatchObject({ statut: 'succes', donnees: 'Formation B' })
  await act(async () => reponses.get('A')!('Formation A'))
  expect(result.current).toMatchObject({ statut: 'succes', donnees: 'Formation B' })
})
