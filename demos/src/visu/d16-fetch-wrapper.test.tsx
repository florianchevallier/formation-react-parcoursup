import { fireEvent, render, screen } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { handlers } from '../../../mock-api/handlers'
import { requetes } from '../demos/d16-fetch-wrapper'
import VisuFetchWrapper from './d16-fetch-wrapper'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

test('chaque requête : le choix puis l’envoi produisent leurs étapes', async () => {
  render(<VisuFetchWrapper />)
  const attendus = [200, 401, 200, 404]
  for (const [i, r] of requetes.entries()) {
    fireEvent.click(await screen.findByRole('button', { name: r.libelle }))
    expect(screen.getByText(`Le clic appelle choisir(${i})`)).toBeInTheDocument()
    expect(screen.getByText('entetes() pose les en-têtes')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer la requête' }))
    expect(await screen.findByText(`Le serveur répond ${attendus[i]}`)).toBeInTheDocument()
    expect(await screen.findByText('setEnCours(false) réactive les boutons')).toBeInTheDocument()
  }
  expect(screen.getByText('http() lance une HttpError')).toBeInTheDocument()
})
