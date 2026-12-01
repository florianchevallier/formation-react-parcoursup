import type { RJSFSchema } from '@rjsf/utils'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FormationForm } from '../formulaires/FormationForm'
import type { Formation } from '../types'

const schema: RJSFSchema = {
  type: 'object',
  required: ['niveau'],
  properties: { niveau: { type: 'string', title: 'Niveau', enum: ['bac+2', 'bac+3'] } },
}

describe('TP8 bonus · widget react-select', () => {
  it('bonus 1 : affiche le ui:placeholder du uiSchema', () => {
    render(<FormationForm schema={schema} uiSchema={{ niveau: { 'ui:placeholder': 'Choisir un niveau' } }} formData={{} as Formation} onSubmit={vi.fn()} />)
    expect(screen.getByText('Choisir un niveau')).toBeInTheDocument()
  })

  it('bonus 2 : marque le champ en erreur avec aria-invalid', async () => {
    const user = userEvent.setup()
    render(<FormationForm schema={schema} uiSchema={{}} formData={{} as Formation} onSubmit={vi.fn()} />)
    expect(screen.getByRole('combobox', { name: 'Niveau' })).toHaveAttribute('aria-invalid', 'false')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(screen.getByRole('combobox', { name: 'Niveau' })).toHaveAttribute('aria-invalid', 'true')
  })
})
