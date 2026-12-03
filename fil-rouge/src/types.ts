// Chez vous, ces types décrivent le contrat de l'API. Ici on reprend ceux du mock.
import type { Mode } from '../../mock-api/data'
export type { Formation, Mode, TypeFormation } from '../../mock-api/data'

// Les modes et leur libellé. Un nouveau mode s'ajoute ici : Record<Mode, …> fait échouer la compilation tant qu'il manque
export const LIBELLES_MODE: Record<Mode, string> = { initiale: 'Formation initiale', apprentissage: 'Apprentissage' }

export function estMode(valeur: string | undefined): valeur is Mode {
  return valeur !== undefined && Object.hasOwn(LIBELLES_MODE, valeur)
}

export interface SchemaFormulaire {
  id: string
  schema: import('@rjsf/utils').RJSFSchema
  uiSchema: import('@rjsf/utils').UiSchema
}
