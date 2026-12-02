import { useState, useSyncExternalStore, type MouseEvent } from 'react'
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
  // Le lien cliqué dans la vraie démo (le routeur est un module : il garde sa page d'une visite à l'autre)
  const [lien, setLien] = useState<string | null>(null)

  const l = {
    liens: ligneDe(source, '<Link to="/">'),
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
  if (!lien) reperes = {}
  else if (!action) reperes = { [l.liens]: 1, [l.accueil]: 2 }
  else if (auth.isLoading) reperes = { [l.liens]: 1, [l.route]: 2, [l.chargement]: 3 }
  else if (!auth.isAuthenticated) reperes = { [l.liens]: 1, [l.route]: 2, [l.chargement]: 3, [l.connecte]: 3 }
  else reperes = { [l.liens]: 1, [l.route]: 2, [l.chargement]: 3, [l.connecte]: 3, [l.table]: 4, [l.role]: 4, ...(autorise ? { [l.page]: 5 } : {}) }

  function noterClic(e: MouseEvent<HTMLDivElement>) {
    const texte = (e.target as HTMLElement).closest('a')?.textContent
    if (texte) setLien(texte)
  }

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noterClic}>
          <DemoProtectedRoute />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!lien ? (
          <p className="consigne">Cliquez sur « Consulter » ou « Modifier ».</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic sur le Link « {lien} »</strong> (ligne {l.liens}) mène le routeur à <code>{chemin}</code>. Routeur en mémoire : la barre d’adresse ne bouge pas.
              </div>
            </li>
            {!action ? (
              <li>
                <div>
                  <strong>La route index</strong> (ligne {l.accueil}) rend une page publique, sans garde.
                </div>
              </li>
            ) : (
              <>
                <li>
                  <div>
                    <strong>La route</strong> (ligne {l.route}) rend ProtectedRoute avec permissionAction=<code>"{action}"</code>.
                  </div>
                </li>
                <li>
                  <div>
                    <strong>Connecté ?</strong> (lignes {l.chargement} et {l.connecte}){' '}
                    {auth.isLoading
                      ? 'La session se charge encore : la garde attend, sans rien décider.'
                      : auth.isAuthenticated
                        ? 'Oui : on passe à la suite.'
                        : 'Non : la garde rend « Connectez-vous d’abord » et s’arrête là. La connexion se fait dans la démo D17.'}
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
                            <strong>Oui : ProtectedRoute rend l’élément protégé</strong> (ligne {l.page}, return element).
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
              </>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'type PermissionAction')} reperes={reperes} />
    </div>
  )
}
