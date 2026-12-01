import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SiPermission } from '../auth/ProtectedRoute'
import { rolesClientDuJeton } from '../auth/permissions'
import { connecter } from '../test/utils'

const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

describe('TP6 bonus', () => {
  it('bonus 1 : lit les rôles d’un client (resource_access)', () => {
    const jeton = `${b64({ alg: 'none' })}.${b64({ resource_access: { 'fil-rouge': { roles: ['export'] }, account: { roles: ['view-profile'] } } })}.sig`
    expect(rolesClientDuJeton(jeton, 'fil-rouge')).toEqual(['export'])
    expect(rolesClientDuJeton(jeton, 'inconnu')).toEqual([])
    expect(rolesClientDuJeton('pas-un-jwt', 'fil-rouge')).toEqual([])
  })

  it('bonus 2 : SiPermission masque un bouton au lecteur', () => {
    connecter(['lecteur'])
    render(
      <SiPermission action="formation:modifier" sinon={<p>Lecture seule</p>}>
        <button>Supprimer</button>
      </SiPermission>,
    )
    expect(screen.queryByRole('button', { name: 'Supprimer' })).not.toBeInTheDocument()
    expect(screen.getByText('Lecture seule')).toBeInTheDocument()
  })

  it('bonus 2 : SiPermission l’affiche au gestionnaire', () => {
    connecter(['gestionnaire'])
    render(
      <SiPermission action="formation:modifier">
        <button>Supprimer</button>
      </SiPermission>,
    )
    expect(screen.getByRole('button', { name: 'Supprimer' })).toBeInTheDocument()
  })
})
