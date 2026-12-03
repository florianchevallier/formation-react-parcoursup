import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
import { API_URL } from '../../../mock-api/handlers'
import { server } from '../test/setup'
import { rendreApp } from '../test/utils'

// Depuis le TP5, les pages font leurs appels elles-mêmes : ces tests ne vérifient que ce que l'écran affiche.
describe('TP4 · la liste et le détail viennent de l’API', () => {
  it('charge la liste depuis l’API (et affiche « Chargement… » en attendant)', async () => {
    server.use(
      http.get(`${API_URL}/formations/records`, () =>
        HttpResponse.json({ data: [{ ...formationsInitiales[0], intitule: 'Formation venue de l’API' }] }),
      ),
    )
    rendreApp('/formations')
    expect(await screen.findByText('Chargement…')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Formation venue de l’API' })).toBeInTheDocument()
  })

  it('affiche une erreur si l’API répond 500', async () => {
    server.use(
      http.get(`${API_URL}/formations/records`, () =>
        HttpResponse.json({ message: 'Kinto en panne' }, { status: 500 }),
      ),
    )
    rendreApp('/formations')
    // fetch écrit à la main : le statut (« HTTP 500 ») ; une fois factorisé (TP5 corrigé) : le message de l'API
    expect(await screen.findByRole('alert')).toHaveTextContent(/Kinto en panne|HTTP 500/)
  })

  it('charge le détail depuis l’API', async () => {
    server.use(
      http.get(`${API_URL}/formations/records/:id`, ({ params }) =>
        HttpResponse.json({ data: { ...formationsInitiales[0], id: params.id, intitule: `Détail ${params.id}` } }),
      ),
    )
    rendreApp('/formations/initiale/bts/f42')
    expect(await screen.findByRole('heading', { name: 'Détail f42' })).toBeInTheDocument()
  })

  it('affiche une erreur sur une formation inconnue (404)', async () => {
    rendreApp('/formations/initiale/bts/inconnue')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Enregistrement introuvable|HTTP 404/)
  })
})
