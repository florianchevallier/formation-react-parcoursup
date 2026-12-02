import type { ReactElement } from 'react'
import { useAuth } from 'react-oidc-context'
import { createMemoryRouter, createRoutesFromElements, Link, Outlet, Route } from 'react-router'
import { RouterProvider } from 'react-router/dom'

export const titre = 'D18 · ProtectedRoute avec permissionAction'
export const objectif = 'Savoir protéger une route par une permission : attendre pendant le chargement, refuser un connecté sans le droit au lieu de le renvoyer vers la connexion.'

type PermissionAction = 'formation:lire' | 'formation:modifier'
export const permissions: Record<string, PermissionAction[]> = {
  lecteur: ['formation:lire'],
  gestionnaire: ['formation:lire', 'formation:modifier'],
}

export function useRoles(): string[] {
  const jeton = useAuth().user?.access_token
  if (!jeton) return []
  const charge = JSON.parse(atob(jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
  return charge.realm_access?.roles ?? []
}

// Même signature que votre ProtectedRoute : l'élément à protéger et l'action requise
function ProtectedRoute({ element, permissionAction }: { element: ReactElement; permissionAction: PermissionAction }) {
  const auth = useAuth()
  const roles = useRoles()
  if (auth.isLoading) return <p>…</p>
  if (!auth.isAuthenticated) return <p>Connectez-vous d’abord (démo D17).</p>
  if (!roles.some((r) => permissions[r]?.includes(permissionAction))) return <p className="erreur">Accès refusé ({roles.join(', ')})</p>
  return element
}

export const router = createMemoryRouter(
  createRoutesFromElements(
    <Route
      path="/"
      element={
        <div className="carte">
          <Link to="/">Accueil</Link> · <Link to="/consulter">Consulter</Link> · <Link to="/modifier">Modifier</Link>
          <Outlet />
        </div>
      }
    >
      <Route index element={<p>Accueil public</p>} />
      <Route path="consulter" element={<ProtectedRoute element={<p>Liste (lecture)</p>} permissionAction="formation:lire" />} />
      <Route path="modifier" element={<ProtectedRoute element={<p>Formulaire (écriture)</p>} permissionAction="formation:modifier" />} />
    </Route>,
  ),
)

export default function DemoProtectedRoute() {
  return <RouterProvider router={router} />
}
