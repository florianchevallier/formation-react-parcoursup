import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
import { ListeFiltrable } from '../components/ListeFiltrable'

const rendre = () => {
  render(<ListeFiltrable formations={formationsInitiales} />, { wrapper: MemoryRouter })
  return userEvent.setup()
}

// Le bouton « Favori » de la ligne qui contient ce texte
const boutonFavori = (texte: RegExp) => within(screen.getByRole('row', { name: texte })).getByRole('button', { name: 'Favori' })

describe('TP2b · Favoris', () => {
  it('chaque ligne a un bouton « Favori », pas encore enfoncé', () => {
    rendre()
    const boutons = screen.getAllByRole('button', { name: 'Favori' })
    expect(boutons).toHaveLength(5)
    for (const bouton of boutons) {
      expect(bouton).toHaveAttribute('aria-pressed', 'false')
    }
    expect(screen.getByText('0 favori')).toBeInTheDocument()
  })

  it('un clic ajoute la formation aux favoris, un second clic l’en retire', async () => {
    const user = rendre()
    await user.click(boutonFavori(/BUT Informatique/))
    expect(boutonFavori(/BUT Informatique/)).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('1 favori')).toBeInTheDocument()

    await user.click(boutonFavori(/BUT Informatique/))
    expect(boutonFavori(/BUT Informatique/)).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('0 favori')).toBeInTheDocument()
  })

  it('le compteur prend un « s » à partir de 2 favoris', async () => {
    const user = rendre()
    await user.click(boutonFavori(/BUT Informatique/))
    await user.click(boutonFavori(/IUT de Tarbes/))
    expect(screen.getByText('2 favoris')).toBeInTheDocument()
  })

  it('la case « Favoris seulement » ne garde que les favoris, et se combine avec la recherche', async () => {
    const user = rendre()
    await user.click(boutonFavori(/BUT Informatique/))
    await user.click(boutonFavori(/IUT de Tarbes/))
    await user.click(screen.getByRole('checkbox', { name: 'Favoris seulement' }))
    expect(screen.getByText('2 formations')).toBeInTheDocument()
    expect(screen.queryByText('BTS Comptabilité et gestion')).not.toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Rechercher' }), 'toulouse')
    expect(screen.getByText('1 formation')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /BUT Informatique/ })).toBeInTheDocument()
  })

  it('les favoris restent quand la table disparaît puis revient', async () => {
    const user = rendre()
    await user.click(boutonFavori(/IUT de Tarbes/))
    // Aucun résultat : la table est retirée de la page, remplacée par un message
    await user.type(screen.getByRole('searchbox', { name: 'Rechercher' }), 'médecine')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()

    await user.clear(screen.getByRole('searchbox', { name: 'Rechercher' }))
    expect(boutonFavori(/IUT de Tarbes/)).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('1 favori')).toBeInTheDocument()
  })
})
