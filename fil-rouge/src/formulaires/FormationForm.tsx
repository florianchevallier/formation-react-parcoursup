import Form from '@rjsf/core'
import type { RJSFSchema, UiSchema } from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import type { Formation } from '../types'

// TODO TP7 (voir ENONCE.md) :
// 1. Messages de validation en français : un validateur customizeValidator({}, localizeFr)
//    (localizeFr vient de 'ajv-i18n/localize/fr'), créé une seule fois, HORS du composant.
// 2. Libellés de RJSF en français : prop translateString, au moins « Errors » → « Erreurs »
//    (TranslatableString.ErrorsLabel ; pour le reste, englishStringTranslator).
// 3. Bouton « Enregistrer » : 'ui:submitButtonOptions': { submitText: 'Enregistrer' } dans le uiSchema.
// 4. noHtml5Validate (sinon le navigateur bloque l'envoi avant RJSF) et showErrorList="top".
// Bonus 1 : customValidate : une formation « publiee » doit avoir une description
//           (message : « Une formation publiée doit avoir une description. »).

interface Props {
  schema: RJSFSchema
  uiSchema: UiSchema
  formData: Formation
  disabled?: boolean
  onSubmit: (formation: Formation) => void
}

export function FormationForm({ schema, uiSchema, formData, disabled, onSubmit }: Props) {
  return (
    <Form
      schema={schema}
      uiSchema={uiSchema}
      formData={formData}
      validator={validator}
      disabled={disabled}
      onSubmit={({ formData }) => onSubmit(formData as Formation)}
    />
  )
}
