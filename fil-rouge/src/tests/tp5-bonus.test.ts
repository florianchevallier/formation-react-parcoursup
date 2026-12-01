import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { creerFetchWrapper } from '../api/fetchWrapper'
import { server } from '../test/setup'

const URL_TEST = 'http://api.test'

describe('TP5 bonus · FetchWrapper', () => {
  it('bonus 1 : post envoie le corps en JSON', async () => {
    let recu: unknown
    server.use(
      http.post(`${URL_TEST}/objets`, async ({ request }) => {
        recu = await request.json()
        return HttpResponse.json({ id: 'n1' }, { status: 201 })
      }),
    )
    const r = await creerFetchWrapper(URL_TEST, () => 't').post<{ id: string }>('/objets', { data: { intitule: 'BTS' } })
    expect(recu).toEqual({ data: { intitule: 'BTS' } })
    expect(r.id).toBe('n1')
  })

  it('bonus 2 : abandonne une requête trop lente (TimeoutError)', async () => {
    server.use(http.get(`${URL_TEST}/lent`, () => new Promise(() => {})))
    const api = creerFetchWrapper(URL_TEST, () => undefined, { delaiMs: 50 })
    await expect(api.get('/lent')).rejects.toMatchObject({ name: 'TimeoutError' })
  })

  it('bonus 2 : garde le signal de l’appelant en plus du délai', async () => {
    server.use(http.get(`${URL_TEST}/lent`, () => new Promise(() => {})))
    const controleur = new AbortController()
    const promesse = creerFetchWrapper(URL_TEST, () => undefined, { delaiMs: 5000 }).get('/lent', controleur.signal)
    controleur.abort()
    await expect(promesse).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('bonus 3 : sur 401, renouvelle le jeton puis rejoue une seule fois', async () => {
    const vus: (string | null)[] = []
    server.use(
      http.get(`${URL_TEST}/moi`, ({ request }) => {
        const entete = request.headers.get('Authorization')
        vus.push(entete)
        return entete === 'Bearer neuf' ? HttpResponse.json({ ok: true }) : HttpResponse.json({ message: 'Jeton expiré' }, { status: 401 })
      }),
    )
    let jeton = 'perime'
    let renouvellements = 0
    const api = creerFetchWrapper(URL_TEST, () => jeton, {
      surNonAutorise: async () => {
        renouvellements++
        jeton = 'neuf'
      },
    })
    expect(await api.get('/moi')).toEqual({ ok: true })
    expect(vus).toEqual(['Bearer perime', 'Bearer neuf'])
    expect(renouvellements).toBe(1)
  })

  it('bonus 3 : ne boucle pas si le jeton renouvelé est encore refusé', async () => {
    let appels = 0
    server.use(
      http.get(`${URL_TEST}/moi`, () => {
        appels++
        return HttpResponse.json({ message: 'Toujours refusé' }, { status: 401 })
      }),
    )
    const api = creerFetchWrapper(URL_TEST, () => 'x', { surNonAutorise: async () => {} })
    await expect(api.get('/moi')).rejects.toMatchObject({ status: 401 })
    expect(appels).toBe(2)
  })
})
