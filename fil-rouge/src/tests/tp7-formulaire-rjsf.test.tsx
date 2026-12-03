import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '../../../mock-api/handlers'
import { HtmlSain } from '../components/HtmlSain'
import { server } from '../test/setup'
import { rendreApp } from '../test/utils'

const EDITION = '/formations/initiale/but/f3/edition'

describe('TP7 · formulaire RJSF chargé depuis l’API', () => {
  it('construit le formulaire à partir du schéma de l’API, prérempli', async () => {
    rendreApp(EDITION, { roles: ['gestionnaire'] })
    expect(await screen.findByLabelText(/Intitulé/)).toHaveValue('BUT Informatique')
    expect(screen.getByLabelText(/Nombre de places/)).toHaveValue(120)
    expect(screen.getByRole('radio', { name: 'Publiée' })).toBeChecked()
  })

  it('affiche les erreurs de validation en français et n’envoie rien', async () => {
    let patchs = 0
    server.use(http.patch(`${API_URL}/formations/records/:id`, () => void patchs++))
    const { user } = rendreApp(EDITION, { roles: ['gestionnaire'] })
    const intitule = await screen.findByLabelText(/Intitulé/)
    await user.clear(intitule)
    await user.type(intitule, 'BUT')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect((await screen.findAllByText(/ne doit pas faire moins de 5 caractères/)).length).toBeGreaterThan(0)
    expect(patchs).toBe(0)
  })

  it('enregistre avec le jeton puis revient au détail mis à jour', async () => {
    let auth: string | null = null
    server.events.on('request:start', ({ request }) => {
      if (request.method === 'PATCH') auth = request.headers.get('Authorization')
    })
    const { user } = rendreApp(EDITION, { roles: ['gestionnaire'] })
    const places = await screen.findByLabelText(/Nombre de places/)
    await user.clear(places)
    await user.type(places, '150')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByRole('heading', { name: 'BUT Informatique' })).toBeInTheDocument()
    expect(screen.getByText('150')).toBeInTheDocument()
    expect(auth).toMatch(/^Bearer /)
    server.events.removeAllListeners()
  })

  it('affiche l’erreur de l’API si l’enregistrement échoue', async () => {
    server.use(http.patch(`${API_URL}/formations/records/:id`, () => HttpResponse.json({ message: 'Droits insuffisants' }, { status: 403 })))
    const { user } = rendreApp(EDITION, { roles: ['gestionnaire'] })
    await screen.findByLabelText(/Intitulé/)
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByText('Enregistrement impossible : Droits insuffisants')).toBeInTheDocument()
  })
})

describe('TP7 · HtmlSain (dompurify)', () => {
  it('garde le HTML de mise en forme', () => {
    render(<HtmlSain html="<p>Option <strong>SLAM</strong></p>" />)
    expect(screen.getByText('SLAM').tagName).toBe('STRONG')
  })

  it('retire les attributs dangereux', () => {
    const { container } = render(<HtmlSain html={'<img src="x" onerror="alert(1)"><script>alert(2)</script>'} />)
    expect(container.innerHTML).not.toContain('onerror')
    expect(container.innerHTML).not.toContain('<script')
  })

  it('la page détail affiche la description en HTML assaini', async () => {
    const { container } = rendreApp('/formations/apprentissage/bts/f2')
    expect((await screen.findByText('Rythme 2 semaines / 2 semaines.')).tagName).toBe('P')
    expect(container.innerHTML).not.toContain('onerror')
  })
})
