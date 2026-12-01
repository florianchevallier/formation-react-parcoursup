import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aLaPermission, rolesDuJeton } from '../auth/permissions'
import { jetonFactice, rendreApp } from '../test/utils'

const EDITION = '/formations/initiale/but/f3/edition'

describe('TP6 · permissions', () => {
  it('lit realm_access.roles dans le jeton', () => {
    expect(rolesDuJeton(jetonFactice(['gestionnaire', 'offline_access']))).toEqual(['gestionnaire', 'offline_access'])
  })

  it('renvoie [] sans jeton ou avec un jeton illisible', () => {
    expect(rolesDuJeton(undefined)).toEqual([])
    expect(rolesDuJeton('pas-un-jwt')).toEqual([])
  })

  it('associe les rôles aux actions', () => {
    expect(aLaPermission(['lecteur'], 'formation:lire')).toBe(true)
    expect(aLaPermission(['lecteur'], 'formation:modifier')).toBe(false)
    expect(aLaPermission(['gestionnaire'], 'formation:modifier')).toBe(true)
    expect(aLaPermission([], 'formation:lire')).toBe(false)
  })
})

describe('TP6 · en-tête', () => {
  it('propose la connexion à un visiteur anonyme', async () => {
    const { user, auth } = rendreApp('/')
    await user.click(within(await screen.findByRole('banner')).getByRole('button', { name: 'Se connecter' }))
    expect(auth.signinRedirect).toHaveBeenCalled()
  })

  it('affiche le nom et le rôle métier de l’utilisateur connecté, et la déconnexion', async () => {
    const { user, auth } = rendreApp('/', { roles: ['gestionnaire', 'offline_access'] })
    const enTete = await screen.findByRole('banner')
    expect(within(enTete).getByText(/camille/)).toHaveTextContent('gestionnaire')
    expect(enTete).not.toHaveTextContent('offline_access')
    await user.click(within(enTete).getByRole('button', { name: 'Se déconnecter' }))
    expect(auth.signoutRedirect).toHaveBeenCalled()
  })
})

describe('TP6 · ProtectedRoute', () => {
  it('demande la connexion à un visiteur anonyme et revient sur la page après login', async () => {
    const { user, auth } = rendreApp(EDITION)
    expect(await screen.findByRole('heading', { name: 'Connexion requise' })).toBeInTheDocument()
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Se connecter' }))
    expect(auth.signinRedirect).toHaveBeenCalledWith({ state: EDITION })
  })

  it('refuse l’édition à un lecteur', async () => {
    rendreApp(EDITION, { roles: ['lecteur'] })
    expect(await screen.findByRole('heading', { name: 'Accès refusé' })).toBeInTheDocument()
  })

  it('ouvre l’édition à un gestionnaire', async () => {
    rendreApp(EDITION, { roles: ['gestionnaire'] })
    expect(await screen.findByRole('heading', { name: /Modifier/ })).toBeInTheDocument()
  })

  it('n’affiche le lien « Modifier » qu’au gestionnaire', async () => {
    const lecteur = rendreApp('/formations/initiale/but/f3', { roles: ['lecteur'] })
    await screen.findByRole('heading', { name: 'BUT Informatique' })
    expect(screen.queryByRole('link', { name: 'Modifier' })).not.toBeInTheDocument()
    lecteur.unmount()

    rendreApp('/formations/initiale/but/f3', { roles: ['gestionnaire'] })
    expect(await screen.findByRole('link', { name: 'Modifier' })).toHaveAttribute('href', EDITION)
  })
})
