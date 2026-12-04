import { useAuth } from 'react-oidc-context'

export type PermissionAction = 'formation:lire' | 'formation:modifier'

const permissionsParRole: Record<string, PermissionAction[]> = {
  lecteur: ['formation:lire'],
  gestionnaire: ['formation:lire', 'formation:modifier'],
}

/** Lit les rôles Keycloak (realm_access.roles) dans le jeton d'accès. Lecture seule : la signature est vérifiée par le back. */
export function rolesDuJeton(jeton: string | undefined): string[] {
  if (!jeton) return []
  try {
    const base64 = jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64)).realm_access?.roles ?? []
  } catch {
    return []
  }
}

/** TODO TP6 bonus 1 : resource_access.<client>.roles ; [] si absent ou illisible. */
export function rolesClientDuJeton(jeton: string | undefined, client: string): string[] {
  void jeton
  void client
  return []
}

export function aLaPermission(roles: string[], action: PermissionAction): boolean {
  // ?. : le jeton contient aussi des rôles techniques (offline_access…) absents de la table
  return roles.some((role) => permissionsParRole[role]?.includes(action))
}

// Déjà écrit : les composants demandent « l'utilisateur peut-il modifier ? », sans connaître les rôles.
export function usePermissions() {
  const roles = rolesDuJeton(useAuth().user?.access_token)

  function peut(action: PermissionAction) {
    return aLaPermission(roles, action)
  }

  return { roles, peut }
}
