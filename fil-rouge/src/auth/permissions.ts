import { useAuth } from 'react-oidc-context'

export type PermissionAction = 'formation:lire' | 'formation:modifier'

const permissionsParRole: Record<string, PermissionAction[]> = {
  lecteur: ['formation:lire'],
  gestionnaire: ['formation:lire', 'formation:modifier'],
}

interface ChargeJwt {
  realm_access?: { roles?: string[] }
  resource_access?: Record<string, { roles?: string[] }>
}

// Décode la partie centrale du JWT (base64url → JSON). Lecture seule : la signature est vérifiée par le back.
function lireCharge(jeton: string | undefined): ChargeJwt {
  if (!jeton) return {}
  try {
    const base64 = jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const octets = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(octets)) as ChargeJwt
  } catch {
    return {}
  }
}

/** Lit les rôles Keycloak (realm_access.roles) dans le jeton d'accès. */
export function rolesDuJeton(jeton: string | undefined): string[] {
  return lireCharge(jeton).realm_access?.roles ?? []
}

/** Bonus 1 : rôles propres à un client Keycloak (resource_access.<client>.roles). */
export function rolesClientDuJeton(jeton: string | undefined, client: string): string[] {
  return lireCharge(jeton).resource_access?.[client]?.roles ?? []
}

export function aLaPermission(roles: string[], action: PermissionAction): boolean {
  // ?. : le jeton contient aussi des rôles techniques (offline_access…) absents de la table
  return roles.some((role) => permissionsParRole[role]?.includes(action))
}

export function usePermissions() {
  const roles = rolesDuJeton(useAuth().user?.access_token)

  function peut(action: PermissionAction) {
    return aLaPermission(roles, action)
  }

  return { roles, peut }
}
