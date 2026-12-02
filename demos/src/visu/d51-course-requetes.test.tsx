import { fireEvent, render, screen } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { handlers } from '../../../mock-api/handlers'
import VisuCourse from './d51-course-requetes'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

test('f1 puis f3 sans la case : f1 répond en dernier et écrase f3', async () => {
  render(<VisuCourse />)
  fireEvent.click(screen.getByRole('button', { name: 'Ouvrir f1 (1,5 s)' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ouvrir f3 (0,3 s)' }))
  expect(screen.getByText(/Sans signal, la requête f1 n’en sait rien/)).toBeInTheDocument()
  expect(await screen.findByText(/l’ancienne réponse écrase la bonne/, undefined, { timeout: 3000 })).toBeInTheDocument()
})
