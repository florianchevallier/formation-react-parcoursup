import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import VisuSuspense from './d13-suspense-lazy'

afterEach(() => vi.unstubAllGlobals())

test('chaque bouton (lazy, lazy déjà chargé, use, gestes dans D03) produit ses étapes', async () => {
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ data: [{ id: 'f1', intitule: 'BTS SIO' }] })))
  render(<VisuSuspense />)
  fireEvent.click(screen.getByRole('button', { name: 'Charger le composant lazy' }))
  expect(await screen.findByText('Le code de GrosComposant n’est pas encore là')).toBeInTheDocument()
  expect(await screen.findByText('Le code est arrivé', {}, { timeout: 3000 })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Charger le composant lazy' }))
  expect(screen.getByText('Le clic rappelle setAfficher(true)')).toBeInTheDocument()

  for (const nom of ['+1', '−1', 'Ajouter un vœu en tête']) {
    fireEvent.click(screen.getByRole('button', { name: 'Charger le composant lazy' }))
    fireEvent.click(screen.getByRole('button', { name: nom }))
    expect(screen.getByText('Ce geste s’exécute dans le composant de D03')).toBeInTheDocument()
  }
  fireEvent.click(screen.getByRole('button', { name: 'Charger le composant lazy' }))
  fireEvent.click(screen.getAllByRole('button', { name: 'Retirer' })[0])
  expect(screen.getByText('Ce geste s’exécute dans le composant de D03')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Charger le composant lazy' }))
  fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: 'x' } })
  expect(screen.getByText('Ce geste s’exécute dans le composant de D03')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Charger les formations avec use()' }))
  expect(screen.getByText('Le clic crée la promesse')).toBeInTheDocument()
  expect(await screen.findByText('La promesse est résolue', {}, { timeout: 2000 })).toBeInTheDocument()
})
