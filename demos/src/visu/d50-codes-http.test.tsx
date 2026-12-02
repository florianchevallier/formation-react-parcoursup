import { fireEvent, render, screen } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { handlers } from '../../../mock-api/handlers'
import VisuCodesHttp from './d50-codes-http'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

test('un 404 : fetch ne lève rien, la réaction vient du tableau', async () => {
  render(<VisuCodesHttp />)
  fireEvent.click(screen.getByRole('button', { name: '404' }))
  expect(await screen.findByText('Le serveur répond 404')).toBeInTheDocument()
  expect(screen.getByText(/fetch ne lève pourtant aucune exception/)).toBeInTheDocument()
})
