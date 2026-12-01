import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { formationsInitiales } from '../../../mock-api/data'
import { TableFormations } from '../components/TableFormations'

const rendre = (formations = formationsInitiales) => {
  render(<TableFormations formations={formations} />, { wrapper: MemoryRouter })
  return userEvent.setup()
}

describe('TP1 bonus · TableFormations', () => {
  it('bonus 1 : la légende de la table donne le nombre de formations et le total des places', () => {
    rendre()
    expect(screen.getByRole('table', { name: '5 formations · 222 places' })).toBeInTheDocument()
  })

  it('bonus 2 : le bouton « Places » trie par places décroissantes, puis croissantes', async () => {
    const user = rendre()
    const enTete = screen.getByRole('columnheader', { name: 'Places' })
    expect(enTete).toHaveAttribute('aria-sort', 'none')

    await user.click(within(enTete).getByRole('button', { name: 'Places' }))
    expect(enTete).toHaveAttribute('aria-sort', 'descending')
    expect(screen.getAllByRole('row')[1]).toHaveAccessibleName(/BUT Informatique/)

    await user.click(within(enTete).getByRole('button', { name: 'Places' }))
    expect(enTete).toHaveAttribute('aria-sort', 'ascending')
    expect(screen.getAllByRole('row')[1]).toHaveAccessibleName(/BTS Comptabilité/)
  })

  it('bonus 2 : trier ne modifie pas le tableau reçu en props', async () => {
    const formations = [...formationsInitiales]
    const user = rendre(formations)
    await user.click(screen.getByRole('button', { name: 'Places' }))
    expect(formations).toEqual(formationsInitiales)
  })
})
