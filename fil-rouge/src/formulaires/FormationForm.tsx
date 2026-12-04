import Form from '@rjsf/core'
import type { RJSFSchema, UiSchema } from '@rjsf/utils'
import { customizeValidator } from '@rjsf/validator-ajv8'
import localizeFr from 'ajv-i18n/localize/fr'
import type { Formation } from '../types'

// Validateur créé une fois au chargement du module, messages d'erreur AJV traduits en français.
const validator = customizeValidator({}, localizeFr)

// TODO bonus 1 (voir ENONCE.md) : customValidate : une formation « publiee » doit avoir une description.

interface Props {
  schema: RJSFSchema
  uiSchema: UiSchema
  formData: Formation
  disabled?: boolean
  onSubmit: (formation: Formation) => void
}

export function FormationForm({ schema, uiSchema, formData, disabled, onSubmit }: Props) {
  // Le uiSchema vient de l'API : on le complète (copie) avec le libellé du bouton, sans modifier l'objet reçu
  const uiSchemaComplet = { ...uiSchema, 'ui:submitButtonOptions': { submitText: 'Enregistrer' } }

  return (
    <Form
      schema={schema}
      uiSchema={uiSchemaComplet}
      formData={formData}
      validator={validator}
      disabled={disabled}
      noHtml5Validate
      onSubmit={({ formData }) => onSubmit(formData as Formation)}
    />
  )
}
