import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { handlers, resetDb } from '../../../mock-api/handlers'
import { http } from './d16-fetch-wrapper'

// Les mêmes handlers MSW que dans le navigateur
const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(resetDb)
afterAll(() => server.close())

const API = '/kinto/v1/buckets/catalogue/collections/formations/records'
const modif = { methode: 'PATCH', corps: { data: { places: 40 } } }

describe('http()', () => {
  it('200 : renvoie les données', async () => {
    const { data } = await http<{ data: { id: string; places: number } }>(`${API}/f1`, { ...modif, jeton: 'demo' })
    expect(data).toMatchObject({ id: 'f1', places: 40 })
  })

  it('401 : lève une HttpError avec le statut et le message du back', async () => {
    await expect(http(`${API}/f1`, modif)).rejects.toMatchObject({ status: 401, message: 'Jeton manquant' })
  })

  it('404 : lève une HttpError, fetch seul ne l’aurait pas fait', async () => {
    await expect(http(`${API}/zzz`)).rejects.toMatchObject({ status: 404, message: 'Enregistrement introuvable' })
  })
})
