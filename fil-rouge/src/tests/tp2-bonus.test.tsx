import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
import { filtrerFormations } from '../components/filtrer'
import { ListeFiltrable } from '../components/ListeFiltrable'

const rendre = () => {
  render(<ListeFiltrable formations={formationsInitiales} />, { wrapper: MemoryRouter })
  return userEvent.setup()
}

describe('TP2 bonus · ListeFiltrable', () => {
  it('bonus 1 : « Réinitialiser » est désactivé sans filtre, puis vide tous les filtres', async () => {
    const user = rendre()
    const bouton = screen.getByRole('button', { name: 'Réinitialiser' })
    expect(bouton).toBeDisabled()

    await user.type(screen.getByRole('searchbox', { name: 'Rechercher' }), 'tarbes')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Mode' }), 'apprentissage')
    expect(screen.getByText('1 formation')).toBeInTheDocument()

    await user.click(bouton)
    expect(screen.getByRole('searchbox', { name: 'Rechercher' })).toHaveValue('')
    expect(screen.getByRole('combobox', { name: 'Mode' })).toHaveValue('tous')
    expect(screen.getByText('5 formations')).toBeInTheDocument()
    expect(bouton).toBeDisabled()
  })

  it('bonus 2 : filtrerFormations sait ne garder que les formations publiées', () => {
    expect(
      filtrerFormations(formationsInitiales, { texte: '', mode: 'tous', publieesSeulement: true }).map((f) => f.id),
    ).toEqual(['f1', 'f2', 'f3', 'f5'])
  })

  it('bonus 2 : la case « Publiées seulement » écarte les brouillons', async () => {
    const user = rendre()
    await user.click(screen.getByRole('checkbox', { name: 'Publiées seulement' }))
    expect(screen.getByText('4 formations')).toBeInTheDocument()
    expect(screen.queryByText('BUT Génie électrique')).not.toBeInTheDocument()
  })

  it('bonus 3 : un message explique une recherche sans résultat, sans table vide', async () => {
    const user = rendre()
    await user.type(screen.getByRole('searchbox', { name: 'Rechercher' }), 'médecine')
    expect(screen.getByText('Aucune formation ne correspond à votre recherche.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  // Bonus 4 : ce test-ci, c'est vous qui l'écrivez (voir ENONCE.md).
  it('bonus 4 : chercher « tarbes » ne laisse qu’une ligne de formation dans la table', async () => {
    const user = rendre()
    await user.type(screen.getByRole('searchbox', { name: 'Rechercher' }), 'tarbes')
    // 2 lignes : l'en-tête et la formation de Tarbes
    expect(screen.getAllByRole('row')).toHaveLength(2)
    expect(screen.getByRole('row', { name: /IUT de Tarbes/ })).toBeInTheDocument()
  })
})
