import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
import { API_URL } from '../api/config'
import type { ReactNode } from 'react'
import type { Api } from '../api/formations'
import type { Formation } from '../types'
import { useFormation } from '../hooks/formations'
import { ApiContext, useApi } from '../api/ApiContext'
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
    expect(await screen.findByRole('alert')).toHaveTextContent('Kinto en panne')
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

  it('renvoie chargement dès le passage de la fiche A affichée à la fiche B', async () => {
    const formationA = { ...formationsInitiales[0], id: 'A' }
    const formationB = { ...formationA, id: 'B' }
    let repondreB!: (formation: Formation) => void
    const attenteB = new Promise<Formation>((resolve) => { repondreB = resolve })
    const api = { lireFormation: (id: string) => id === 'A' ? Promise.resolve(formationA) : attenteB }
    function wrapper({ children }: { children: ReactNode }) {
      return <ApiContext value={api as Api}>{children}</ApiContext>
    }
    const { result, rerender } = renderHook((id) => useFormation(id), { initialProps: 'A', wrapper })
    await waitFor(() => expect(result.current).toEqual({ statut: 'succes', donnees: formationA }))
    rerender('B')
    expect(result.current).toEqual({ statut: 'chargement' })
    await act(async () => repondreB(formationB))
    expect(result.current).toEqual({ statut: 'succes', donnees: formationB })
  })

  it('annule A quand on passe à B et ignore une réponse tardive de A', async () => {
    const repondre = new Map<string, (formation: Formation) => void>()
    const signaux = new Map<string, AbortSignal>()
    const api = {
      lireFormation(id: string, signal: AbortSignal) {
        signaux.set(id, signal)
        return new Promise<Formation>((resolve) => repondre.set(id, resolve))
      },
    }
    function wrapper({ children }: { children: ReactNode }) {
      return <ApiContext value={api as Api}>{children}</ApiContext>
    }
    const { result, rerender, unmount } = renderHook((id) => useFormation(id), { initialProps: 'A', wrapper })
    rerender('B')
    expect(signaux.get('A')?.aborted).toBe(true)
    expect(result.current.statut).toBe('chargement')
    const formationB = { ...formationsInitiales[0], id: 'B' }
    await act(async () => repondre.get('B')!(formationB))
    await act(async () => repondre.get('A')!({ ...formationB, id: 'A' }))
    expect(result.current).toEqual({ statut: 'succes', donnees: formationB })
    unmount()
    expect(signaux.get('B')?.aborted).toBe(true)
  })

  it('affiche « Formation introuvable. » sur un 404', async () => {
    rendreApp('/formations/initiale/bts/inconnue')
    expect(await screen.findByRole('alert')).toHaveTextContent('Formation introuvable.')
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
