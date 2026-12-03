import { render, renderHook, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
import { API_URL } from '../api/config'
import { useApi } from '../api/ApiContext'
import { server } from '../test/setup'
import { rendreApp } from '../test/utils'

describe('TP4 · useFormations / useFormation et ApiContext', () => {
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
    server.use(http.get(`${API_URL}/formations/records`, () => HttpResponse.json({ message: 'Kinto en panne' }, { status: 500 })))
    rendreApp('/formations')
    // Au TP5, la page écrite à la main affiche le statut (« HTTP 500 ») ; useFormations, le message de l'API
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

  it('affiche « Formation introuvable. » sur un 404', async () => {
    rendreApp('/formations/initiale/bts/inconnue')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Formation introuvable\.|HTTP 404/)
  })

  it('useApi() hors de <ApiProvider> lève une erreur explicite', () => {
    expect(() => renderHook(() => useApi())).toThrow('useApi doit être appelé sous <ApiProvider>')
  })

  it('un composant peut recevoir une fausse Api par le contexte', async () => {
    const { ApiContext } = await import('../api/ApiContext')
    const { useFormations } = await import('../hooks/formations')
    const fausseApi = { listerFormations: () => Promise.resolve(formationsInitiales.slice(0, 2)) }
    function Compteur() {
      const etat = useFormations()
      return <p>{etat.statut === 'succes' ? `${etat.donnees.length} reçues` : etat.statut}</p>
    }
    render(
      <ApiContext value={fausseApi as never}>
        <Compteur />
      </ApiContext>,
    )
    expect(await screen.findByText('2 reçues')).toBeInTheDocument()
  })
})
