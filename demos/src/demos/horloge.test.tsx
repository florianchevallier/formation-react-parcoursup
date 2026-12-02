import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import DemoEffet from './d05-effet-nettoyage'

const depart = new Date(2026, 11, 3, 9, 0, 0)

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(depart)
})

afterEach(() => {
  vi.useRealTimers()
})

function avancer(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

function heureApres(ms: number) {
  return new Date(depart.getTime() + ms).toLocaleTimeString('fr-FR')
}

it('actualise l’heure après une seconde', () => {
  render(<DemoEffet />)
  avancer(1000)
  expect(screen.getByText(heureApres(1000))).toBeInTheDocument()
})

it('remplace la cadence à chaque changement', () => {
  render(<DemoEffet />)
  fireEvent.click(screen.getByRole('button', { name: '3 secondes' }))
  avancer(2000)
  expect(screen.getByText(heureApres(0))).toBeInTheDocument()
  avancer(1000)
  expect(screen.getByText(heureApres(3000))).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '1 seconde' }))
  avancer(1000)
  expect(screen.getByText(heureApres(4000))).toBeInTheDocument()
  expect(vi.getTimerCount()).toBe(1)
})

it('arrête le timer au démontage et en recrée un au remontage', () => {
  render(<DemoEffet />)
  fireEvent.click(screen.getByRole('button', { name: /Démonter/ }))
  expect(vi.getTimerCount()).toBe(0)
  fireEvent.click(screen.getByRole('button', { name: /Monter/ }))
  expect(vi.getTimerCount()).toBe(1)
})
