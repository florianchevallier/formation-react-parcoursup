import { fireEvent, render, screen } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { handlers } from '../../../mock-api/handlers'
import VisuCourse from './d51-course-requetes'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

test('chaque geste de la démo produit ses étapes, et f1 écrase f3 sans la case', async () => {
  render(<VisuCourse />)
  const caseAnnuler = screen.getByRole('checkbox')

  fireEvent.click(caseAnnuler)
  expect(screen.getByText(/aucune formation n’est demandée/)).toBeInTheDocument()
  fireEvent.click(caseAnnuler)
  expect(screen.getByText('La case appelle setAnnuler(false)')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Ouvrir f1 (1,5 s)' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ouvrir f3 (0,3 s)' }))
  expect(screen.getByText(/id passe de f1 à f3/)).toBeInTheDocument()
  expect(screen.getByText(/Sans signal, la requête f1 n’en sait rien/)).toBeInTheDocument()
  expect(await screen.findByText(/l’ancienne réponse écrase la bonne/, undefined, { timeout: 3000 })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Ouvrir f3 (0,3 s)' }))
  expect(screen.getByText(/id vaut déjà f3/)).toBeInTheDocument()

  fireEvent.click(caseAnnuler)
  expect(screen.getByText(/la requête f3 repart/)).toBeInTheDocument()
  expect(await screen.findByText('La requête f3 part')).toBeInTheDocument()
})
