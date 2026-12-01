import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { rendreApp } from '../test/utils'

describe('TP4b · Les filtres dans l’URL', () => {
  it('lit la recherche dans l’URL : /formations?q=toulouse', async () => {
    rendreApp('/formations?q=toulouse')
    expect(await screen.findByText('3 formations')).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Rechercher' })).toHaveValue('toulouse')
  })

  it('lit le mode dans l’URL : /formations?mode=apprentissage', async () => {
    rendreApp('/formations?mode=apprentissage')
    expect(await screen.findByText('2 formations')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Mode' })).toHaveValue('apprentissage')
  })

  it('un mode inconnu dans l’URL vaut « Tous »', async () => {
    rendreApp('/formations?q=toulouse&mode=distanciel')
    expect(await screen.findByText('3 formations')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Mode' })).toHaveValue('tous')
  })

  it('écrit la saisie et le mode dans l’URL', async () => {
    const { user, router } = rendreApp('/formations')
    await user.type(await screen.findByRole('searchbox', { name: 'Rechercher' }), 'tarbes')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Mode' }), 'apprentissage')
    const params = new URLSearchParams(router.state.location.search)
    expect(params.get('q')).toBe('tarbes')
    expect(params.get('mode')).toBe('apprentissage')
    expect(screen.getByText('1 formation')).toBeInTheDocument()
  })

  it('« Réinitialiser » vide l’URL', async () => {
    const { user, router } = rendreApp('/formations?q=tarbes&mode=apprentissage&publiees=oui')
    expect(await screen.findByText('Aucune formation ne correspond à votre recherche.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Réinitialiser' }))
    expect(router.state.location.search).toBe('')
    expect(screen.getByText('5 formations')).toBeInTheDocument()
  })
})
