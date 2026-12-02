import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { schemaFormation } from '../../../mock-api/data'
import VisuWidget from './d20-widget-react-select'

afterEach(() => vi.unstubAllGlobals())

test('choisir un mot-clé montre ce que le widget reçoit et rend', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ data: schemaFormation }), { status: 200 })))
  render(<VisuWidget />)
  expect(await screen.findByText(/réponse 200/)).toBeInTheDocument()
  const liste = screen.getByLabelText('Mots-clés')
  fireEvent.keyDown(liste, { key: 'ArrowDown' })
  fireEvent.click(await screen.findByText('réseau'))
  expect(screen.getByText('onChange(["réseau"])')).toBeInTheDocument()
})
