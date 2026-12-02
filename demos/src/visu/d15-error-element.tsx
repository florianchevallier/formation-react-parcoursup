import { useSyncExternalStore } from 'react'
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
  routePlante: ligneDe(source, 'path="plante"'),
  throwPlante: ligneDe(source, 'throw new Error('),
  routeLoader: ligneDe(source, 'path="formations/:id"'),
  loader: ligneDe(source, 'loader={'),
  throwData: ligneDe(source, 'throw data('),
  useRouteError: ligneDe(source, 'useRouteError()'),
  estReponse: ligneDe(source, 'isRouteErrorResponse(erreur)'),
  afficheReponse: ligneDe(source, '{erreur.status} :'),
  afficheErreur: ligneDe(source, '<p className="erreur">Erreur :'),
}

const messagePlante = /throw new Error\('(.*)'\)/.exec(source)?.[1]

export default function VisuErreurs() {
  const etat = useSyncExternalStore(abonner, lireEtat)
  const reponse = isRouteErrorResponse(etat.errors && Object.values(etat.errors)[0])
  const erreur = reponse || etat.location.pathname === '/plante'

  const reperes = !erreur
    ? {}
    : reponse
      ? { [L.routeLoader]: 1, [L.loader]: 1, [L.throwData]: 2, [L.racine]: 3, [L.estReponse]: 4, [L.afficheReponse]: 4 }
      : { [L.routePlante]: 1, [L.throwPlante]: 2, [L.racine]: 3, [L.useRouteError]: 4, [L.afficheErreur]: 4 }

  return (
    <div className="visu">
      <div>
        <DemoErreurs />

        <h2>Ce qui vient de se passer</h2>
        {!erreur ? (
          <p className="consigne">
            Cliquez « Composant qui plante » : le code à droite montre où l’erreur part, qui l’attrape et ce qui est remplacé.
          </p>
        ) : (
          <ol className="etapes" aria-live="polite">
            {reponse ? (
              <>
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
                    <strong>Le lien mène à {etat.location.pathname}</strong> : le routeur choisit la route <code>plante</code> (ligne{' '}
                    {L.routePlante}) et dessine <code>&lt;Plante /&gt;</code>.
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
                  <small>Le menu fait partie du Layout : il disparaît avec lui. « Recommencer » renvoie le routeur à l’accueil.</small>
                </p>
              </div>
            </li>
            <li>
              <div>
                <strong>PageErreur lit l’erreur</strong> avec <code>useRouteError()</code> (ligne {L.useRouteError}).{' '}
                {reponse ? (
                  <>
                    <code>isRouteErrorResponse</code> la reconnaît comme une réponse HTTP (ligne {L.estReponse}) : on affiche son statut et
                    son texte (ligne {L.afficheReponse}).
                  </>
                ) : (
                  <>Ce n’est pas une réponse HTTP : on arrive ligne {L.afficheErreur}, qui affiche son message.</>
                )}
              </div>
            </li>
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function PageErreur')} reperes={reperes} />
    </div>
  )
}
