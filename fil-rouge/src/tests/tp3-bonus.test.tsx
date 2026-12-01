import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
// L'URL de la fausse API (l'appli n'a pas encore de couche api/ au TP3)
import { API_URL } from '../../../mock-api/handlers'
import { server } from '../test/setup'
import { rendreApp } from '../test/utils'

describe('TP3 bonus', () => {
  it('bonus 1 : la page 404 rappelle l’adresse demandée', async () => {
    rendreApp('/nimporte/quoi')
    expect(await screen.findByText('Aucune page à l’adresse /nimporte/quoi.')).toBeInTheDocument()
  })

  it('bonus 2 : si le détail plante au rendu, l’en-tête reste affiché', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}) // React journalise l'erreur attrapée
    // Une API qui ne respecte pas son contrat : motsCles vaut null, .join() plante au rendu
    server.use(
      http.get(`${API_URL}/formations/records/:id`, () => HttpResponse.json({ data: { ...formationsInitiales[0], motsCles: null } })),
    )
    // Avant le TP4, le détail lit les données statiques et non l'API : on les altère aussi, le temps du test
    const motsCles = formationsInitiales[0].motsCles
    ;(formationsInitiales[0] as { motsCles: unknown }).motsCles = null
    try {
      rendreApp('/formations/initiale/bts/f1')
      expect(await screen.findByRole('heading', { name: 'Oups, une erreur est survenue' })).toBeInTheDocument()
      expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeInTheDocument()
    } finally {
      formationsInitiales[0].motsCles = motsCles
    }
  })

  it('bonus 3 : un mode inconnu dans l’URL affiche la page 404', async () => {
    rendreApp('/formations/distanciel/but/f3')
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
  })
})
