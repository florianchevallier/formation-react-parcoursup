// Chez vous, ces types décrivent le contrat de l'API. Ici on reprend ceux du mock.
export type { Formation, Mode, TypeFormation } from '../../mock-api/data'

export interface SchemaFormulaire {
  id: string
  schema: import('@rjsf/utils').RJSFSchema
  uiSchema: import('@rjsf/utils').UiSchema
}
