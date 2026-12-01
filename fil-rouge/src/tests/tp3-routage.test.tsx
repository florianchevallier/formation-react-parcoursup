import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { rendreApp } from '../test/utils'

describe('TP3 · routage', () => {
  it('affiche l’accueil sur /, dans le layout avec la navigation', async () => {
    rendreApp('/')
    expect(await screen.findByRole('heading', { name: 'Back-office des formations' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeInTheDocument()
  })

  it('navigue vers la liste par le menu', async () => {
    const { user } = rendreApp('/')
    await user.click(screen.getByRole('link', { name: 'Formations' }))
    expect(await screen.findByRole('heading', { name: 'Formations' })).toBeInTheDocument()
  })

  it('affiche le détail à partir des paramètres de l’URL', async () => {
    rendreApp('/formations/initiale/but/f3')
    expect(await screen.findByRole('heading', { name: 'BUT Informatique' })).toBeInTheDocument()
  })

  it('fait de l’intitulé un lien vers /formations/:mode/:type/:id', async () => {
    rendreApp('/formations')
    expect(await screen.findByRole('link', { name: 'BUT Génie électrique' })).toHaveAttribute(
      'href',
      '/formations/apprentissage/but/f4',
    )
  })

  it('ouvre le détail depuis la liste', async () => {
    const { user } = rendreApp('/formations')
    await user.click(await screen.findByRole('link', { name: 'Licence pro Métiers du numérique' }))
    expect(await screen.findByRole('heading', { name: 'Licence pro Métiers du numérique' })).toBeInTheDocument()
  })

  it('affiche la page 404 pour une URL inconnue', async () => {
    rendreApp('/nimporte/quoi')
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
  })
})
