import type { RegistryWidgetsType } from '@rjsf/utils'
import { ReactSelectWidget } from './ReactSelectWidget'

// Remplace le <select> natif de RJSF partout où le schéma en produit un (listes enum, tableaux d'enum).
export const widgets: RegistryWidgetsType = { SelectWidget: ReactSelectWidget }
