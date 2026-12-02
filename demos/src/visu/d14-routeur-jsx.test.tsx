import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import VisuRouteur from './d14-routeur-jsx'

const cliquer = (el: HTMLElement) => act(async () => fireEvent.click(el))
// Le texte des lignes qui portent la pastille 1
const lignesDuGeste = () =>
  [...document.querySelectorAll('.ligne.active')].filter((l) => l.querySelector('.numero b')?.textContent === '1').map((l) => l.textContent)

test('chaque lien du Layout, les liens de la Liste et le bouton Retour produisent leurs étapes', async () => {
  render(<VisuRouteur />)
  expect(screen.getByText('Cliquez sur « Formations ».')).toBeInTheDocument()
  const nav = within(document.querySelector('nav') as HTMLElement)
  for (const lien of nav.getAllByRole('link')) {
    await cliquer(lien)
    const to = `to="${lien.getAttribute('href')}"`
    expect(document.querySelector('.etapes')?.textContent).toContain(`Le lien ${to}`)
    expect(lignesDuGeste()[0]).toContain(`<NavLink ${to}`)
  }

  await cliquer(nav.getByRole('link', { name: 'Détail BTS SIO' }))
  expect(screen.getByText('Le routeur cherche la route de /formations/initiale/bts/f1')).toBeInTheDocument()
  expect(screen.getByText("mode = 'initiale' · type = 'bts' · id = 'f1'")).toBeInTheDocument()
  expect(screen.getByText('<Detail />')).toBeInTheDocument()

  await cliquer(screen.getByRole('button', { name: 'Retour' }))
  expect(screen.getByText('navigate(-1)')).toBeInTheDocument()
  expect(lignesDuGeste()[0]).toContain('navigate(-1)')

  await cliquer(nav.getByRole('link', { name: 'Formations' }))
  for (const nom of ['BTS SIO', 'BUT Génie électrique']) {
    await cliquer(nav.getByRole('link', { name: 'Formations' }))
    const lien = screen.getByRole('link', { name: nom })
    await cliquer(lien)
    // La pastille 1 est sur le <Link> de la Liste, pas sur le NavLink qui a le même `to`
    expect(lignesDuGeste()[0]).toContain(`<Link to="${lien.getAttribute('href')}"`)
  }
})
