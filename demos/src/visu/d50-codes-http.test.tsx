import { fireEvent, render, screen } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { handlers } from '../../../mock-api/handlers'
import { reactions } from '../demos/d50-codes-http'
import VisuCodesHttp from './d50-codes-http'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

test('chaque bouton : fetch ne lève rien, la réaction vient du tableau', async () => {
  render(<VisuCodesHttp />)
  for (const code of Object.keys(reactions)) {
    fireEvent.click(screen.getByRole('button', { name: code }))
    expect(await screen.findByText(`Le serveur répond ${code}`)).toBeInTheDocument()
    expect(screen.getByText('setJournal ajoute la ligne en tête du journal')).toBeInTheDocument()
    if (code !== '200') expect(screen.getByText(/fetch ne lève pourtant aucune exception/)).toBeInTheDocument()
  }
})
