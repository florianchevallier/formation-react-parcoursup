import { screen } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '../../../mock-api/handlers'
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
