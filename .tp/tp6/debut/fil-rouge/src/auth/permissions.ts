import { useAuth } from 'react-oidc-context'

export type PermissionAction = 'formation:lire' | 'formation:modifier'

// TODO TP6 étape 1 : la table des rôles → actions (lecteur → lire ; gestionnaire → lire + modifier)

/** TODO TP6 étape 1 : décoder la 2e partie du JWT (base64url → JSON) et renvoyer realm_access.roles ; [] si absent ou illisible. */
export function rolesDuJeton(jeton: string | undefined): string[] {
  void jeton
  return []
}

/** TODO TP6 bonus 1 : resource_access.<client>.roles ; [] si absent ou illisible. */
export function rolesClientDuJeton(jeton: string | undefined, client: string): string[] {
  void jeton
  void client
  return []
}

/** TODO TP6 étape 1 : vrai si l'un des rôles donne droit à l'action (en passant par la table). */
export function aLaPermission(roles: string[], action: PermissionAction): boolean {
  void roles
  void action
  return true
}

// Déjà écrit : les composants demandent « l'utilisateur peut-il modifier ? », sans connaître les rôles.
export function usePermissions() {
  const roles = rolesDuJeton(useAuth().user?.access_token)

  function peut(action: PermissionAction) {
    return aLaPermission(roles, action)
  }

  return { roles, peut }
}
