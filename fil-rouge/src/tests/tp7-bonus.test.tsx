import { render, screen } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '../../../mock-api/handlers'
import { HtmlSain } from '../components/HtmlSain'
import { server } from '../test/setup'
import { rendreApp } from '../test/utils'

const EDITION = '/formations/initiale/but/f3/edition'

describe('TP7 bonus', () => {
  it('bonus 1 : refuse une formation publiée sans description', async () => {
    let patchs = 0
    server.use(http.patch(`${API_URL}/formations/records/:id`, () => void patchs++))
    const { user } = rendreApp(EDITION, { roles: ['gestionnaire'] })
    await user.clear(await screen.findByLabelText(/Description/))
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect((await screen.findAllByText(/Une formation publiée doit avoir une description/)).length).toBeGreaterThan(0)
    expect(patchs).toBe(0)
  })

  it('bonus 2 : Annuler revient au détail sans rien envoyer', async () => {
    let patchs = 0
    server.use(http.patch(`${API_URL}/formations/records/:id`, () => void patchs++))
    const { user } = rendreApp(EDITION, { roles: ['gestionnaire'] })
    await user.click(await screen.findByRole('button', { name: 'Annuler' }))
    expect(await screen.findByRole('heading', { name: 'BUT Informatique' })).toBeInTheDocument()
    expect(patchs).toBe(0)
  })
})

describe('TP7 bonus 0 · HtmlSain (dompurify)', () => {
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
