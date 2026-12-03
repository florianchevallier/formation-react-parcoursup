import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it } from 'vitest'
import FormationsPage from '../pages/FormationsPage'
import { server } from '../test/setup'

const URL_FORMATIONS = '/kinto/v1/buckets/catalogue/collections/formations/records'

// La page seule, SANS <ApiProvider> : useFormations() lèverait une erreur, votre fetch n'en a pas besoin.
function rendrePage() {
  const router = createMemoryRouter([{ path: '/formations', element: <FormationsPage /> }], {
    initialEntries: ['/formations'],
  })
  render(<RouterProvider router={router} />)
}

describe('TP5 · charger les formations à la main', () => {
  it('affiche « Chargement… », puis la liste reçue par son propre fetch', async () => {
    rendrePage()
    expect(screen.getByText('Chargement…')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'BUT Informatique' })).toBeInTheDocument()
  })

  it('affiche « Erreur : HTTP 404 » si l’API répond 404 (reponse.ok testé)', async () => {
    server.use(http.get(URL_FORMATIONS, () => new HttpResponse(null, { status: 404 })))
    rendrePage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Erreur : HTTP 404')
  })
})
