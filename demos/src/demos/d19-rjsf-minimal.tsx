import Form from '@rjsf/core'
import type { RJSFSchema, UiSchema } from '@rjsf/utils'
import { customizeValidator } from '@rjsf/validator-ajv8'
import localizeFr from 'ajv-i18n/localize/fr'
import { useState } from 'react'

export const titre = 'D19 · RJSF : un formulaire décrit par un schéma'
export const objectif = 'Comprendre qu’avec RJSF on décrit un formulaire au lieu de le coder : le schéma dit la donnée, le uiSchema dit l’écran.'

// Le schéma JSON dit QUOI saisir (types, contraintes)…
export const schema: RJSFSchema = {
  title: 'Nouvelle formation',
  type: 'object',
  required: ['intitule', 'places'],
  properties: {
    intitule: { type: 'string', title: 'Intitulé', minLength: 5 },
    places: { type: 'integer', title: 'Places', minimum: 1 },
    mode: { type: 'string', title: 'Mode', enum: ['initiale', 'apprentissage'], default: 'initiale' },
    contact: { type: 'string', title: 'Courriel de contact', format: 'email' },
  },
}

// … le uiSchema dit COMMENT l'afficher (widgets, ordre, aides)
export const uiSchema: UiSchema = {
  mode: { 'ui:widget': 'radio', 'ui:enumNames': ['Formation initiale', 'Apprentissage'] },
  contact: { 'ui:help': 'Facultatif' },
  'ui:submitButtonOptions': { submitText: 'Créer' },
}

// Le validateur AJV, une fois pour toutes, avec les messages en français
export const validator = customizeValidator({}, localizeFr)

export default function DemoRjsf() {
  const [resultat, setResultat] = useState<unknown>()
  return (
    <div className="carte">
      <Form
        schema={schema}
        uiSchema={uiSchema}
        validator={validator}
        liveValidate="onChange" // RJSF 6.11 : 'onChange' | 'onBlur' (le booléen est déprécié)
        showErrorList={false}
        noHtml5Validate
        onSubmit={({ formData }) => setResultat(formData)}
      />
      {resultat !== undefined && <pre>{JSON.stringify(resultat, null, 2)}</pre>}
    </div>
  )
}
