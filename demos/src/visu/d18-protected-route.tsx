import { useSyncExternalStore } from 'react'
import { useAuth } from 'react-oidc-context'
import source from '../demos/d18-protected-route.tsx?raw'
import DemoProtectedRoute, { permissions, router, useRoles } from '../demos/d18-protected-route'
import { CodeSource, ligneDe } from './CodeSource'

const ecouter = (rappel: () => void) => router.subscribe(rappel)
const lireChemin = () => router.state.location.pathname

// La route et l'action demandée, comme dans le JSX des routes de la démo
const ROUTES: Record<string, 'formation:lire' | 'formation:modifier'> = { '/consulter': 'formation:lire', '/modifier': 'formation:modifier' }

export default function VisuProtectedRoute() {
  const chemin = useSyncExternalStore(ecouter, lireChemin)
  const auth = useAuth()
  const roles = useRoles()
  const action = ROUTES[chemin]

  const l = {
    accueil: ligneDe(source, '<Route index'),
    route: action ? ligneDe(source, `path="${chemin.slice(1)}"`) : 0,
    chargement: ligneDe(source, 'if (auth.isLoading)'),
    connecte: ligneDe(source, 'if (!auth.isAuthenticated)'),
    role: ligneDe(source, 'if (!roles.some'),
    page: ligneDe(source, 'return element'),
    table: ligneDe(source, 'const permissions'),
  }
  const accordees = roles.flatMap((r) => permissions[r] ?? [])
  const autorise = action !== undefined && accordees.includes(action)

  let reperes: Record<number, number> = {}
  if (!action) reperes = { [l.accueil]: 1 }
  else if (auth.isLoading) reperes = { [l.route]: 1, [l.chargement]: 2 }
  else if (!auth.isAuthenticated) reperes = { [l.route]: 1, [l.chargement]: 2, [l.connecte]: 2 }
  else reperes = { [l.route]: 1, [l.chargement]: 2, [l.connecte]: 2, [l.table]: 3, [l.role]: 3, ...(autorise ? { [l.page]: 4 } : {}) }

  return (
    <div className="visu">
      <div>
        <DemoProtectedRoute />
        <p className="consigne">
          Pas de bouton de déconnexion ici : pour changer de compte, se déconnecter dans la démo D17 (<a href="#d17-login-keycloak">#d17-login-keycloak</a>), puis
          revenir.
        </p>

        <h2>Ce qui vient de se passer</h2>
        {!action ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Adresse « / »</strong> : la route index (ligne {l.accueil}) affiche une page publique, sans garde. Cliquez sur « Consulter » ou « Modifier ».
              </div>
            </li>
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le lien mène le routeur à « {chemin} »</strong> (routeur en mémoire : la barre d’adresse ne bouge pas). La route (ligne {l.route}) rend ProtectedRoute avec permissionAction=
                <code>"{action}"</code>.
              </div>
            </li>
            <li>
              <div>
                <strong>Connecté ?</strong> (lignes {l.chargement} et {l.connecte}){' '}
                {auth.isLoading
                  ? 'La session se charge encore : la garde attend, sans rien décider.'
                  : auth.isAuthenticated
                    ? 'Oui : on passe à la suite.'
                    : 'Non : la garde affiche « Connectez-vous d’abord » et s’arrête là.'}
              </div>
            </li>
            {auth.isAuthenticated && (
              <>
                <li>
                  <div>
                    <strong>A-t-il la permission ?</strong> Les rôles du jeton donnent des permissions par la table (ligne {l.table}), puis la ligne {l.role} cherche{' '}
                    <code>{action}</code> dedans.
                    <code className="valeur">
                      rôles : {roles.join(', ') || 'aucun'} → permissions : {accordees.join(', ') || 'aucune'}
                    </code>
                  </div>
                </li>
                <li>
                  <div>
                    {autorise ? (
                      <>
                        <strong>Oui : la page s’affiche</strong> (ligne {l.page}, return element).
                      </>
                    ) : (
                      <>
                        <strong>Non : « Accès refusé »</strong> (ligne {l.role}). Il est connecté, on ne le renvoie donc pas vers la connexion.
                      </>
                    )}
                  </div>
                </li>
              </>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'type PermissionAction')} reperes={reperes} />
    </div>
  )
}
