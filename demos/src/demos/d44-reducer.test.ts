import { describe, expect, it } from 'vitest'
import { voeuxReducer } from './d08-reducer'

// D44 · Un reducer est une fonction pure : on le teste sans React, sans rendu, sans DOM
describe('voeuxReducer', () => {
  it('ajoute un vœu non confirmé à la fin', () => {
    const apres = voeuxReducer([], { type: 'ajouter', nom: 'BTS SIO' })
    expect(apres).toEqual([{ id: 1, nom: 'BTS SIO', confirme: false }])
  })

  it('bascule un vœu sans modifier le tableau reçu', () => {
    const avant = [{ id: 1, nom: 'BTS SIO', confirme: false }]
    const apres = voeuxReducer(avant, { type: 'basculer', id: 1 })
    expect(apres[0].confirme).toBe(true)
    expect(avant[0].confirme).toBe(false) // l'ancien état est intact : nouvel objet, nouveau tableau
    expect(apres).not.toBe(avant)
  })
})
