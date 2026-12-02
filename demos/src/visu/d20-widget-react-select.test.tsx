import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { schemaFormation } from '../../../mock-api/data'
import VisuWidget from './d20-widget-react-select'

afterEach(() => vi.unstubAllGlobals())

test('la réponse de l’API, chaque champ et « Enregistrer » produisent une étape', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ data: schemaFormation }), { status: 200 })))
  render(<VisuWidget />)
  expect(await screen.findByText(/réponse 200/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect(screen.getByText(/AJV trouve 5 erreur\(s\)/)).toBeInTheDocument()

  const textes: [RegExp, string][] = [
    [/Intitulé/, 'BTS SIO'],
    [/Établissement/, 'Lycée'],
    [/Ville/, 'Toulouse'],
    [/Nombre de places/, '30'],
    [/Description/, '<p>ok</p>'],
  ]
  for (const [nom, valeur] of textes) {
    fireEvent.change(screen.getByLabelText(nom), { target: { value: valeur } })
    expect(screen.getByText(/est décrit dans le schéma reçu de l’API/)).toBeInTheDocument()
  }
  expect(screen.getByText(/widget « textarea »/)).toBeInTheDocument()
  fireEvent.click(screen.getByLabelText('Publiée'))
  expect(screen.getByText(/widget « radio »/)).toBeInTheDocument()

  const liste = screen.getByLabelText('Mots-clés')
  fireEvent.keyDown(liste, { key: 'ArrowDown' })
  fireEvent.click(await screen.findByText('réseau'))
  expect(screen.getByText('onChange(["réseau"])')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  expect(screen.getByText(/aucune erreur/)).toBeInTheDocument()
})
