import { delay, http, HttpResponse } from 'msw'
import { formationsInitiales, schemaFormation, type Formation } from './data'

// Mêmes URL que Kinto : /v1/buckets/{bucket}/collections/{collection}/records[/{id}]
export const API_URL = '/kinto/v1/buckets/catalogue/collections'

let formations: Formation[] = structuredClone(formationsInitiales)
export const resetDb = () => {
  formations = structuredClone(formationsInitiales)
}

const notFound = () => HttpResponse.json({ code: 404, error: 'Not Found', message: 'Enregistrement introuvable' }, { status: 404 })

export const handlers = [
  http.get(`${API_URL}/formations/records`, async () => {
    await delay(150)
    return HttpResponse.json({ data: formations })
  }),

  http.get(`${API_URL}/formations/records/:id`, async ({ params }) => {
    await delay(150)
    const f = formations.find((x) => x.id === params.id)
    return f ? HttpResponse.json({ data: f }) : notFound()
  }),

  // Écriture : jeton exigé (on ne vérifie que sa présence, le vrai back vérifie la signature et les rôles).
  http.patch(`${API_URL}/formations/records/:id`, async ({ params, request }) => {
    await delay(150)
    if (!request.headers.get('Authorization')?.startsWith('Bearer ')) {
      return HttpResponse.json({ code: 401, error: 'Unauthorized', message: 'Jeton manquant' }, { status: 401 })
    }
    const i = formations.findIndex((x) => x.id === params.id)
    if (i < 0) return notFound()
    const { data } = (await request.json()) as { data: Partial<Formation> }
    formations[i] = { ...formations[i], ...data, id: formations[i].id }
    return HttpResponse.json({ data: formations[i] })
  }),

  http.get(`${API_URL}/schemas/records/:id`, async ({ params }) => {
    await delay(150)
    return params.id === schemaFormation.id ? HttpResponse.json({ data: schemaFormation }) : notFound()
  }),

  // Démos du J3 (D50, D51) : une réponse au statut voulu, et une lecture au délai voulu
  http.get('/kinto/v1/demo/statut/:code', ({ params }) => {
    const status = Number(params.code)
    return HttpResponse.json({ code: status, message: `Réponse ${status} simulée` }, { status })
  }),

  http.get('/kinto/v1/demo/lent/:id', async ({ params, request }) => {
    await delay(Number(new URL(request.url).searchParams.get('delai') ?? 500))
    const f = formations.find((x) => x.id === params.id)
    return f ? HttpResponse.json({ data: f }) : notFound()
  }),
]
