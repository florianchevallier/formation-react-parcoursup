import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '../../../mock-api/handlers'
import { requete } from '../api/fetchWrapper'
import { server } from '../test/setup'

describe('requete (api/fetchWrapper.ts)', () => {
  it('renvoie le champ data de la réponse', async () => {
    const formations = await requete<{ id: string }[]>('/formations/records')
    expect(formations.length).toBeGreaterThan(0)
  })

  it('ajoute Authorization: Bearer <jeton> quand un jeton est donné', async () => {
    let recu: string | null = null
    server.use(
      http.get(`${API_URL}/formations/records`, ({ request }) => {
        recu = request.headers.get('Authorization')
        return HttpResponse.json({ data: [] })
      }),
    )
    await requete('/formations/records', {}, 'essai')
    expect(recu).toBe('Bearer essai')
  })

  it('lève une Error avec le message du corps si la réponse n’est pas ok', async () => {
    await expect(requete('/formations/records/inconnue')).rejects.toThrow('Enregistrement introuvable')
  })
})
