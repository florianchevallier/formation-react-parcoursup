import { fireEvent, render, screen } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { handlers } from '../../../mock-api/handlers'
import VisuFetchWrapper from './d16-fetch-wrapper'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

test('un PATCH sans jeton : le vrai statut 401 et la HttpError levée', async () => {
  render(<VisuFetchWrapper />)
  fireEvent.click(screen.getByRole('button', { name: 'PATCH /records/f1 sans jeton' }))
  expect(screen.getByText(/pas d’Authorization car pas de jeton/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Envoyer la requête' }))
  expect(await screen.findByText('Le serveur répond 401')).toBeInTheDocument()
  expect(screen.getByText('http() lance une HttpError')).toBeInTheDocument()
})
