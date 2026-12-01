import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
import { filtrerFormations } from '../components/filtrer'
import { ListeFiltrable } from '../components/ListeFiltrable'

describe('TP2 · filtrerFormations (fonction pure)', () => {
  it('ne filtre rien avec des filtres vides', () => {
    expect(filtrerFormations(formationsInitiales, { texte: '', mode: 'tous' })).toHaveLength(5)
  })

  it('cherche dans intitulé, établissement et ville, sans tenir compte des accents ni de la casse', () => {
    expect(filtrerFormations(formationsInitiales, { texte: 'GENIE', mode: 'tous' }).map((f) => f.id)).toEqual(['f4'])
    expect(filtrerFormations(formationsInitiales, { texte: 'tarbes', mode: 'tous' }).map((f) => f.id)).toEqual(['f4'])
  })

  it('filtre par mode', () => {
    expect(filtrerFormations(formationsInitiales, { texte: '', mode: 'apprentissage' }).map((f) => f.id)).toEqual(['f2', 'f4'])
  })

  it('ne modifie pas le tableau reçu', () => {
    const copie = [...formationsInitiales]
    filtrerFormations(formationsInitiales, { texte: 'bts', mode: 'initiale' })
    expect(formationsInitiales).toEqual(copie)
  })
})

describe('TP2 · ListeFiltrable (formulaire contrôlé)', () => {
  const rendre = () => {
    render(<ListeFiltrable formations={formationsInitiales} />, { wrapper: MemoryRouter })
    return userEvent.setup()
  }

  it('filtre la table au fil de la saisie', async () => {
    const user = rendre()
    await user.type(screen.getByRole('searchbox', { name: 'Rechercher' }), 'toulouse')
    expect(screen.getByText('3 formations')).toBeInTheDocument()
    expect(screen.queryByText('BUT Génie électrique')).not.toBeInTheDocument()
  })

  it('filtre par mode avec la liste déroulante', async () => {
    const user = rendre()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Mode' }), 'apprentissage')
    expect(screen.getByText('2 formations')).toBeInTheDocument()
  })

  it('combine les deux filtres', async () => {
    const user = rendre()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Mode' }), 'initiale')
    await user.type(screen.getByRole('searchbox', { name: 'Rechercher' }), 'bts')
    expect(screen.getByText('1 formation')).toBeInTheDocument()
  })
})
