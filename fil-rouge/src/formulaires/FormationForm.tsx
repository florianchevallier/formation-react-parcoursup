import Form from '@rjsf/core'
import type { RJSFSchema, UiSchema } from '@rjsf/utils'
import validator from '@rjsf/validator-ajv8'
import type { Formation } from '../types'

// TODO TP7 palier 2 (voir ENONCE.md) :
// 1. Messages de validation en français : un validateur customizeValidator({}, localizeFr)
//    (localizeFr vient de 'ajv-i18n/localize/fr'), créé une seule fois, HORS du composant.
// 2. Bouton « Enregistrer » : une COPIE complétée du uiSchema reçu (une prop ne se modifie pas) :
//    { ...uiSchema, 'ui:submitButtonOptions': { submitText: 'Enregistrer' } }
// 3. noHtml5Validate (sinon le navigateur vérifie avant RJSF, avec ses propres bulles).
// Bonus 1 : customValidate : une formation « publiee » doit avoir une description
//           (message : « Une formation publiée doit avoir une description. »).
// Pour aller plus loin (sans test) : translateString (« Errors » → « Erreurs ») et showErrorList="top".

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
