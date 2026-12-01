import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
import { TableFormations } from '../components/TableFormations'

// MemoryRouter ne sert pas encore au TP1 : il servira quand l'intitulé deviendra un lien (TP3).
const rendre = (formations = formationsInitiales) =>
  render(<TableFormations formations={formations} />, { wrapper: MemoryRouter })

describe('TP1 · TableFormations', () => {
  // En premier : React ne signale une key manquante qu'au premier rendu du composant.
  it('donne une key à chaque ligne (sinon React écrit une erreur dans la console)', () => {
    const erreurs = vi.spyOn(console, 'error').mockImplementation(() => {})
    rendre()
    const messages = erreurs.mock.calls.flat().join(' ')
    erreurs.mockRestore()
    expect(messages).not.toMatch(/"key" prop/)
  })

  it('affiche une ligne par formation, plus la ligne d’en-tête', () => {
    rendre()
    expect(screen.getAllByRole('row')).toHaveLength(formationsInitiales.length + 1)
  })

  it('affiche 5 en-têtes de colonne en <th scope="col">', () => {
    rendre()
    const enTetes = screen.getAllByRole('columnheader')
    expect(enTetes.map((th) => th.textContent)).toEqual(['Intitulé', 'Établissement', 'Ville', 'Places', 'Statut'])
    for (const th of enTetes) {
      expect(th).toHaveAttribute('scope', 'col')
    }
  })

  it('affiche intitulé, établissement, ville, places et statut', () => {
    rendre()
    const ligne = screen.getByRole('row', { name: /BUT Informatique/ })
    expect(within(ligne).getByText('BUT Informatique')).toBeInTheDocument()
    expect(within(ligne).getByText('IUT Paul-Sabatier')).toBeInTheDocument()
    expect(within(ligne).getByText('Toulouse')).toBeInTheDocument()
    expect(within(ligne).getByText('120')).toBeInTheDocument()
    expect(within(ligne).getByText('Publiée')).toBeInTheDocument()
    const brouillon = screen.getByRole('row', { name: /BUT Génie électrique/ })
    expect(within(brouillon).getByText('Brouillon')).toBeInTheDocument()
  })

  it('affiche « Aucune formation. » quand la liste est vide', () => {
    rendre([])
    expect(screen.getByText('Aucune formation.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})
