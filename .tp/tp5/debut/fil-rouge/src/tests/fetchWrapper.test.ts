import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '../api/config'
import { creerFetchWrapper, HttpError } from '../api/fetchWrapper'
import { creerApi } from '../api/formations'
import { server } from '../test/setup'

const URL_TEST = 'http://api.test'

describe('FetchWrapper (le client HTTP du fil rouge)', () => {
  it('renvoie le JSON typé', async () => {
    server.use(http.get(`${URL_TEST}/ping`, () => HttpResponse.json({ pong: true })))
    const api = creerFetchWrapper(URL_TEST, () => undefined)
    const r = await api.get<{ pong: boolean }>('/ping')
    expect(r.pong).toBe(true)
  })

  it('ajoute Authorization: Bearer <jeton> quand un jeton existe', async () => {
    let entete: string | null = null
    server.use(
      http.get(`${URL_TEST}/moi`, ({ request }) => {
        entete = request.headers.get('Authorization')
        return HttpResponse.json({})
      }),
    )
    await creerFetchWrapper(URL_TEST, () => 'abc.def.ghi').get('/moi')
    expect(entete).toBe('Bearer abc.def.ghi')
  })

  it('n’envoie pas d’Authorization sans jeton', async () => {
    let entete: string | null = 'non lu'
    server.use(
      http.get(`${URL_TEST}/moi`, ({ request }) => {
        entete = request.headers.get('Authorization')
        return HttpResponse.json({})
      }),
    )
    await creerFetchWrapper(URL_TEST, () => undefined).get('/moi')
    expect(entete).toBeNull()
  })

  it('lit le jeton à chaque requête (jeton renouvelé)', async () => {
    const vus: (string | null)[] = []
    server.use(
      http.get(`${URL_TEST}/moi`, ({ request }) => {
        vus.push(request.headers.get('Authorization'))
        return HttpResponse.json({})
      }),
    )
    let jeton = 'v1'
    const api = creerFetchWrapper(URL_TEST, () => jeton)
    await api.get('/moi')
    jeton = 'v2'
    await api.get('/moi')
    expect(vus).toEqual(['Bearer v1', 'Bearer v2'])
  })

  it('envoie le corps en JSON pour un PATCH', async () => {
    let recu: unknown
    let type: string | null = null
    server.use(
      http.patch(`${URL_TEST}/objet/1`, async ({ request }) => {
        recu = await request.json()
        type = request.headers.get('Content-Type')
        return HttpResponse.json({ ok: true })
      }),
    )
    await creerFetchWrapper(URL_TEST, () => 't').patch('/objet/1', { data: { places: 3 } })
    expect(recu).toEqual({ data: { places: 3 } })
    expect(type).toBe('application/json')
  })

  it('lève une HttpError avec le statut et le message de l’API', async () => {
    server.use(http.get(`${URL_TEST}/absent`, () => HttpResponse.json({ message: 'Enregistrement introuvable' }, { status: 404 })))
    const erreur = await creerFetchWrapper(URL_TEST, () => undefined).get('/absent').catch((e: unknown) => e)
    expect(erreur).toBeInstanceOf(HttpError)
    expect(erreur).toMatchObject({ status: 404, message: 'Enregistrement introuvable' })
  })

  it('lève une HttpError même si la réponse d’erreur n’est pas du JSON', async () => {
    server.use(http.get(`${URL_TEST}/panne`, () => new HttpResponse('Bad Gateway', { status: 502, statusText: 'Bad Gateway' })))
    await expect(creerFetchWrapper(URL_TEST, () => undefined).get('/panne')).rejects.toMatchObject({ status: 502 })
  })

  it('renvoie undefined sur un 204 (pas de corps à lire)', async () => {
    server.use(http.get(`${URL_TEST}/vide`, () => new HttpResponse(null, { status: 204 })))
    expect(await creerFetchWrapper(URL_TEST, () => undefined).get('/vide')).toBeUndefined()
  })

  it('l’API simulée refuse un PATCH sans jeton (401) et l’accepte avec un Bearer', async () => {
    const sansJeton = creerApi(creerFetchWrapper(API_URL, () => undefined))
    await expect(sansJeton.modifierFormation('f1', { places: 40 })).rejects.toMatchObject({ status: 401, message: 'Jeton manquant' })
    const avecJeton = creerApi(creerFetchWrapper(API_URL, () => 'essai'))
    expect(await avecJeton.modifierFormation('f1', { places: 40 })).toMatchObject({ id: 'f1', places: 40 })
  })

  it('respecte l’AbortSignal', async () => {
    server.use(http.get(`${URL_TEST}/lent`, () => new Promise(() => {})))
    const controleur = new AbortController()
    const promesse = creerFetchWrapper(URL_TEST, () => undefined).get('/lent', controleur.signal)
    controleur.abort()
    await expect(promesse).rejects.toMatchObject({ name: 'AbortError' })
  })
})
