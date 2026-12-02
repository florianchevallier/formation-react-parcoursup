import { useState, useSyncExternalStore, type ReactNode, type SyntheticEvent } from 'react'
import { isRouteErrorResponse } from 'react-router'
import source from '../demos/d15-error-element.tsx?raw'
import DemoErreurs, { router } from '../demos/d15-error-element'
import { CodeSource, ligneDe } from './CodeSource'

// La page lit l'état du vrai routeur de la démo. Une erreur de rendu est attrapée par la boundary React du routeur,
// pas rangée dans router.state.errors (qui ne reçoit que celles des loaders) : on la reconnaît donc au chemin.
const abonner = (rappel: () => void) => router.subscribe(rappel)
const lireEtat = () => router.state

const L = {
  racine: ligneDe(source, 'errorElement={<PageErreur />}'),
  index: ligneDe(source, '<Route index element={<p>Tout va bien'),
  routePlante: ligneDe(source, 'path="plante"'),
  throwPlante: ligneDe(source, 'throw new Error('),
  routeLoader: ligneDe(source, 'path="formations/:id"'),
  loader: ligneDe(source, 'loader={'),
  throwData: ligneDe(source, 'throw data('),
  useRouteError: ligneDe(source, 'useRouteError()'),
  estReponse: ligneDe(source, 'isRouteErrorResponse(erreur)'),
  afficheReponse: ligneDe(source, '{erreur.status} :'),
  afficheErreur: ligneDe(source, '<p className="erreur">Erreur :'),
  lienAccueil: ligneDe(source, '<Link to="/">Accueil'),
  lienPlante: ligneDe(source, '<Link to="/plante">'),
  outlet: ligneDe(source, '<Outlet />'),
  recommencer: ligneDe(source, "router.navigate('/')"),
  summary: ligneDe(source, '<summary>'),
  boutonLoader: ligneDe(source, "router.navigate('/formations/inconnue')"),
}

const messagePlante = /throw new Error\('(.*)'\)/.exec(source)?.[1]

type Geste = 'accueil' | 'plante' | 'recommencer' | 'reserve' | 'loader'
const GESTES: Record<string, Geste> = {
  Accueil: 'accueil',
  'Composant qui plante': 'plante',
  Recommencer: 'recommencer',
  'Loader 404': 'loader',
}

function lireGeste(e: SyntheticEvent): Geste | undefined {
  const cible = (e.target as Element).closest('a, button, summary')
  if (!cible) return undefined
  return cible.tagName === 'SUMMARY' ? 'reserve' : GESTES[cible.textContent ?? '']
}

export default function VisuErreurs() {
  const etat = useSyncExternalStore(abonner, lireEtat)
  const [geste, setGeste] = useState<Geste>()
  const noter = (e: SyntheticEvent) => {
    const g = lireGeste(e)
    if (g) setGeste(g)
  }

  const reponse = isRouteErrorResponse(etat.errors && Object.values(etat.errors)[0])
  // Le dernier geste décide, sauf quand le routeur montre une erreur : elle vient du lien qui plante ou du bouton Loader 404
  const vue: Geste | undefined =
    geste === 'reserve' ? 'reserve' : reponse ? 'loader' : etat.location.pathname === '/plante' ? 'plante' : geste

  let reperes: Record<number, number> = {}
  let etapes: ReactNode = null

  if (vue === 'reserve') {
    reperes = { [L.summary]: 1 }
    etapes = (
      <li>
        <div>
          <strong>Le &lt;details&gt; s’ouvre ou se ferme</strong> (ligne {L.summary}) : c’est le navigateur qui le fait. Aucune ligne de
          React ne s’exécute, le routeur ne bouge pas.
        </div>
      </li>
    )
  } else if (vue === 'accueil' || vue === 'recommencer') {
    reperes = { [vue === 'accueil' ? L.lienAccueil : L.recommencer]: 1, [L.racine]: 2, [L.index]: 2, [L.outlet]: 3 }
    etapes = (
      <>
        <li>
          <div>
            {vue === 'accueil' ? (
              <>
                <strong>Le &lt;Link to="/"&gt; change l’URL</strong> (ligne {L.lienAccueil}), sans recharger la page.
              </>
            ) : (
              <>
                <strong>Le bouton appelle router.navigate('/')</strong> (ligne {L.recommencer}). Le routeur vit hors de React : on lui parle
                directement. Une navigation efface l’erreur précédente.
              </>
            )}
            <code className="valeur">URL : {etat.location.pathname}</code>
          </div>
        </li>
        <li>
          <div>
            <strong>Le routeur retient la route racine et sa route index</strong> (lignes {L.racine} et {L.index}) : sans erreur, il dessine{' '}
            <code>&lt;Layout /&gt;</code> et son menu.
          </div>
        </li>
        <li>
          <div>
            <strong>La route index s’affiche dans l’&lt;Outlet /&gt; du Layout</strong> (ligne {L.outlet}) :
            <code className="valeur">Tout va bien</code>
          </div>
        </li>
      </>
    )
  } else if (vue === 'loader' && !reponse) {
    // Le temps que le routeur appelle le loader
    reperes = { [L.boutonLoader]: 1 }
    etapes = (
      <li>
        <div>
          <strong>Le bouton appelle router.navigate('/formations/inconnue')</strong> (ligne {L.boutonLoader}).
        </div>
      </li>
    )
  } else if (vue === 'loader' || vue === 'plante') {
    reperes = reponse
      ? {
          [L.boutonLoader]: 1,
          [L.routeLoader]: 2,
          [L.loader]: 2,
          [L.throwData]: 3,
          [L.racine]: 4,
          [L.useRouteError]: 5,
          [L.estReponse]: 5,
          [L.afficheReponse]: 5,
        }
      : { [L.lienPlante]: 1, [L.routePlante]: 2, [L.throwPlante]: 3, [L.racine]: 4, [L.useRouteError]: 5, [L.afficheErreur]: 5 }
    etapes = (
      <>
        {reponse ? (
          <>
            <li>
              <div>
                <strong>Le bouton appelle router.navigate('/formations/inconnue')</strong> (ligne {L.boutonLoader}).
              </div>
            </li>
            <li>
              <div>
                <strong>Le routeur va sur {etat.location.pathname}</strong> : route <code>formations/:id</code> (ligne {L.routeLoader}). Avant
                d’afficher la page, il appelle son <code>loader</code> (ligne {L.loader}), une fonction qui charge les données.
              </div>
            </li>
            <li>
              <div>
                <strong>Le loader lance une réponse HTTP 404</strong> avec <code>data(…)</code> (ligne {L.throwData}). Ce n’est pas une
                exception JavaScript, mais le routeur la traite pareil : la page n’est jamais affichée.
              </div>
            </li>
          </>
        ) : (
          <>
            <li>
              <div>
                <strong>Le &lt;Link to="/plante"&gt; change l’URL</strong> (ligne {L.lienPlante}) :
                <code className="valeur">URL : {etat.location.pathname}</code>
              </div>
            </li>
            <li>
              <div>
                <strong>Le routeur choisit la route plante</strong> (ligne {L.routePlante}) et dessine <code>&lt;Plante /&gt;</code>.
              </div>
            </li>
            <li>
              <div>
                <strong>Plante lance une exception pendant son rendu</strong> (ligne {L.throwPlante}) :
                <code className="valeur">{messagePlante}</code>
              </div>
            </li>
          </>
        )}
        <li>
          <div>
            <strong>Le routeur remonte jusqu’à l’errorElement le plus proche</strong> : la route de la page n’en a pas, la racine en a un
            (ligne {L.racine}). Il dessine <code>&lt;PageErreur /&gt;</code> à la place de tout ce que dessinait la racine.
            <code className="valeur">
              {`racine : <Layout /> (menu)  ← remplacée\n└ ${reponse ? 'formations/:id' : 'plante'} : pas d’errorElement`}
            </code>
            <p>
              <small>Le menu fait partie du Layout : il disparaît avec lui.</small>
            </p>
          </div>
        </li>
        <li>
          <div>
            <strong>PageErreur lit l’erreur</strong> avec <code>useRouteError()</code> (ligne {L.useRouteError}).{' '}
            {reponse ? (
              <>
                <code>isRouteErrorResponse</code> la reconnaît comme une réponse HTTP (ligne {L.estReponse}) : on affiche son statut et son
                texte (ligne {L.afficheReponse}).
              </>
            ) : (
              <>Ce n’est pas une réponse HTTP : on arrive ligne {L.afficheErreur}, qui affiche son message.</>
            )}
          </div>
        </li>
      </>
    )
  }

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noter}>
          <DemoErreurs />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!etapes ? (
          <p className="consigne">Cliquez « Composant qui plante ».</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            {etapes}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function PageErreur')} reperes={reperes} />
    </div>
  )
}
