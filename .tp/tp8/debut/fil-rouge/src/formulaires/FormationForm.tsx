import Form from '@rjsf/core'
import { englishStringTranslator, TranslatableString, type CustomValidator, type RJSFSchema, type UiSchema } from '@rjsf/utils'
import { customizeValidator } from '@rjsf/validator-ajv8'
import localizeFr from 'ajv-i18n/localize/fr'
import type { Formation } from '../types'

// Validateur créé une fois au chargement du module, messages d'erreur AJV traduits en français.
const validator = customizeValidator({}, localizeFr)

// Libellés de l'interface RJSF (les messages de validation, eux, viennent d'ajv-i18n)
const libelles: Partial<Record<TranslatableString, string>> = {
  [TranslatableString.ErrorsLabel]: 'Erreurs',
  [TranslatableString.AddItemButton]: 'Ajouter',
  [TranslatableString.RemoveButton]: 'Supprimer',
  [TranslatableString.MoveUpButton]: 'Monter',
  [TranslatableString.MoveDownButton]: 'Descendre',
}
// Bonus 1 : une règle qui croise deux champs, écrite en TypeScript plutôt qu'en JSON Schema (if/then)
const verifier: CustomValidator<Formation> = (donnees, erreurs) => {
  if (donnees?.statut === 'publiee' && !donnees.description?.trim()) {
    erreurs.description?.addError('Une formation publiée doit avoir une description.')
  }
  return erreurs
}

// Notre libellé français s'il existe, sinon le texte anglais d'origine de RJSF
function traduire(texte: TranslatableString, params?: string[]) {
  return libelles[texte] ?? englishStringTranslator(texte, params)
}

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
      customValidate={verifier}
      // TODO TP8 : passer widgets={widgets} (formulaires/widgets.ts) pour remplacer les <select> natifs
      translateString={traduire}
      disabled={disabled}
      noHtml5Validate
      showErrorList="top"
      onSubmit={({ formData }) => onSubmit(formData as Formation)}
    />
  )
}
