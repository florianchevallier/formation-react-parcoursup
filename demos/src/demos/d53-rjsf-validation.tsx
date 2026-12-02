import Form from '@rjsf/core'
import type { CustomValidator, RJSFSchema } from '@rjsf/utils'
import { customizeValidator } from '@rjsf/validator-ajv8'
import localizeFr from 'ajv-i18n/localize/fr'

export const titre = 'D53 · RJSF : format maison et règle croisée'
export const objectif = 'Savoir étendre la validation RJSF : un format maison par customFormats, et une règle qui croise deux champs dans customValidate.'

// Format maison : un code UAI d'établissement (7 chiffres + 1 lettre), utilisable dans tous les schémas
export const validator = customizeValidator({ customFormats: { uai: /^\d{7}[A-Z]$/ } }, localizeFr)

interface Session {
  uai?: string
  debut?: string
  fin?: string
}

export const schema: RJSFSchema = {
  type: 'object',
  required: ['uai', 'debut', 'fin'],
  properties: {
    uai: { type: 'string', title: 'Code UAI', format: 'uai' },
    debut: { type: 'string', title: 'Début', format: 'date' },
    fin: { type: 'string', title: 'Fin', format: 'date' },
  },
}

// Ce que JSON Schema dit mal : une règle qui compare deux champs
export const verifier: CustomValidator<Session> = (donnees, erreurs) => {
  if (donnees?.debut && donnees.fin && donnees.fin < donnees.debut) erreurs.fin?.addError('La fin doit suivre le début.')
  return erreurs
}

export default function DemoValidation() {
  return (
    <div className="carte">
      <Form schema={schema} uiSchema={{ 'ui:submitButtonOptions': { submitText: 'Valider' } }} validator={validator} customValidate={verifier} liveValidate="onChange" noHtml5Validate showErrorList={false} />
    </div>
  )
}
