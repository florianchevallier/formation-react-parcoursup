import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '../../../mock-api/handlers'
import { server } from '../test/setup'
import { rendreApp } from '../test/utils'

const EDITION = '/formations/initiale/but/f3/edition'

describe('TP8 (bonus) · widget react-select', () => {
  it('affiche les mots-clés actuels dans un react-select', async () => {
    rendreApp(EDITION, { roles: ['gestionnaire'] })
    await screen.findByLabelText(/Intitulé/)
    // react-select affiche chaque valeur choisie avec un bouton « Remove … » ; le <select> natif, une listbox
    expect(screen.getByRole('button', { name: 'Remove développement' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove données' })).toBeInTheDocument()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('ajoute un mot-clé au clavier et l’enregistre', async () => {
    let envoye: unknown
    server.use(
      http.patch(`${API_URL}/formations/records/:id`, async ({ request }) => {
        envoye = await request.json()
        return HttpResponse.json(envoye as object)
      }),
    )
    const { user } = rendreApp(EDITION, { roles: ['gestionnaire'] })
    await screen.findByLabelText(/Intitulé/)
    await user.type(screen.getByRole('combobox', { name: 'Mots-clés' }), 'web{Enter}')
    expect(screen.getByRole('button', { name: 'Remove web' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await screen.findByRole('heading', { name: 'BUT Informatique' }).catch(() => undefined)
    expect(envoye).toMatchObject({ data: { motsCles: ['développement', 'données', 'web'] } })
  })
})
