import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuSuspense from './d13-suspense-lazy'

test('le composant lazy passe par le fallback puis s’affiche', async () => {
  render(<VisuSuspense />)
  fireEvent.click(screen.getByRole('button', { name: 'Charger le composant lazy' }))
  expect(await screen.findByText('Le code de GrosComposant n’est pas encore là')).toBeInTheDocument()
  expect(await screen.findByText('Le code est arrivé', {}, { timeout: 3000 })).toBeInTheDocument()
})
