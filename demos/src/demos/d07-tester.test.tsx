// D7 · Tester un composant comme un utilisateur : on cherche par rôle et libellé, on tape, on clique.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import DemoFormulaire from './d04-formulaire-controle'

describe('D4 · formulaire contrôlé', () => {
  it('bloque l’envoi tant que l’intitulé est trop court', async () => {
    const user = userEvent.setup()
    render(<DemoFormulaire />)

    expect(screen.getByText('Au moins 3 caractères')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Envoyer' })).toBeDisabled()

    await user.type(screen.getByLabelText('Intitulé'), 'BTS SIO')
    expect(screen.queryByText('Au moins 3 caractères')).not.toBeInTheDocument()
  })

  it('affiche la saisie envoyée', async () => {
    const user = userEvent.setup()
    render(<DemoFormulaire />)
    await user.type(screen.getByLabelText('Intitulé'), 'BUT Info')
    await user.click(screen.getByLabelText('En apprentissage'))
    await user.click(screen.getByRole('button', { name: 'Envoyer' }))
    expect(screen.getByText(/"apprentissage": true/)).toBeInTheDocument()
  })
})
