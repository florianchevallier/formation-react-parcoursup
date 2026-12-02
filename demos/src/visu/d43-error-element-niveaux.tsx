import { useState, useSyncExternalStore, type ReactNode, type SyntheticEvent } from 'react'
import source from '../demos/d43-error-element-niveaux.tsx?raw'
import DemoErreursNiveaux, { router } from '../demos/d43-error-element-niveaux'
import { CodeSource, ligneDe } from './CodeSource'

// La page lit le chemin dans l'état du vrai routeur de la démo : les deux pages plantent toujours.
// (Une erreur de rendu ne passe pas par router.state.errors, réservé aux loaders.)
const abonner = (rappel: () => void) => router.subscribe(rappel)
const lireEtat = () => router.state

const L = {
  racine: ligneDe(source, 'errorElement={erreurRacine}'),
  index: ligneDe(source, '<Route index element={<p>Tout va bien'),
  protegee: ligneDe(source, 'path="protegee"'),
  nue: ligneDe(source, 'path="nue"'),
  plante: ligneDe(source, 'throw new Error('),
  outlet: ligneDe(source, '<Outlet />'),
  erreurRacine: ligneDe(source, 'const erreurRacine'),
  erreurPage: ligneDe(source, 'const erreurPage'),
  useRouteError: ligneDe(source, 'useRouteError()'),
  message: ligneDe(source, 'Attrapé par'),
  lienAccueil: ligneDe(source, '<Link to="/">Accueil'),
  lienProtegee: ligneDe(source, '<Link to="/protegee">'),
  lienNue: ligneDe(source, '<Link to="/nue">'),
  recommencer: ligneDe(source, "router.navigate('/')"),
}

type Geste = 'accueil' | 'recommencer' | 'lien'

function lireGeste(e: SyntheticEvent): Geste | undefined {
  const cible = (e.target as Element).closest('a, button')
  if (cible?.textContent === 'Recommencer') return 'recommencer'
  if (cible?.textContent === 'Accueil') return 'accueil'
  if (cible) return 'lien'
}

export default function VisuErreursNiveaux() {
  const etat = useSyncExternalStore(abonner, lireEtat)
  const [geste, setGeste] = useState<Geste>()
  const noter = (e: SyntheticEvent) => {
    const g = lireGeste(e)
    if (g) setGeste(g)
  }

  const page = etat.location.pathname.slice(1)
  const plantee = page === 'nue' || page === 'protegee'
  const parLaRacine = page === 'nue'

  let reperes: Record<number, number> = {}
  let etapes: ReactNode = null

  if (plantee) {
    reperes = parLaRacine
      ? { [L.lienNue]: 1, [L.nue]: 2, [L.plante]: 2, [L.racine]: 3, [L.erreurRacine]: 4, [L.useRouteError]: 5, [L.message]: 5 }
      : { [L.lienProtegee]: 1, [L.protegee]: 2, [L.plante]: 2, [L.erreurPage]: 3, [L.outlet]: 4, [L.useRouteError]: 5, [L.message]: 5 }
    etapes = (
      <>
        <li>
          <div>
            <strong>Le &lt;Link to="/{page}"&gt; change l’URL</strong> (ligne {parLaRacine ? L.lienNue : L.lienProtegee}).
          </div>
        </li>
        <li>
          <div>
            <strong>La route {page} dessine &lt;Plante /&gt;</strong> (ligne {parLaRacine ? L.nue : L.protegee}), qui lance une exception
            pendant son rendu (ligne {L.plante}).
          </div>
        </li>
        {parLaRacine ? (
          <>
            <li>
              <div>
                <strong>La route nue n’a pas d’errorElement</strong> : l’erreur remonte à la route parente, la racine (ligne {L.racine}), qui en
                a un.
              </div>
            </li>
            <li>
              <div>
                <strong>L’errorElement de la racine remplace tout ce qu’elle dessinait</strong> (ligne {L.erreurRacine}) : le Layout et son
                menu disparaissent.
                <code className="valeur">{'racine : <Layout /> (menu)  ← remplacée\n└ nue : pas d’errorElement'}</code>
              </div>
            </li>
          </>
        ) : (
          <>
            <li>
              <div>
                <strong>La route protegee a son propre errorElement</strong> (ligne {L.protegee}, défini ligne {L.erreurPage}) : l’erreur
                s’arrête là, elle ne remonte pas.
              </div>
            </li>
            <li>
              <div>
                <strong>Seule la page est remplacée</strong>, dans l’<code>&lt;Outlet /&gt;</code> du Layout (ligne {L.outlet}) : le menu reste.
                <code className="valeur">{'racine : <Layout /> (menu)  ← reste\n└ protegee : son errorElement  ← remplacée'}</code>
              </div>
            </li>
          </>
        )}
        <li>
          <div>
            <strong>Erreur lit l’exception avec useRouteError()</strong> (ligne {L.useRouteError}) et affiche son message (ligne {L.message}) :
            <code className="valeur">rendu impossible</code>
          </div>
        </li>
      </>
    )
  } else if (geste) {
    reperes = { [geste === 'recommencer' ? L.recommencer : L.lienAccueil]: 1, [L.racine]: 2, [L.index]: 2, [L.outlet]: 3 }
    etapes = (
      <>
        <li>
          <div>
            {geste === 'recommencer' ? (
              <>
                <strong>Le bouton appelle router.navigate('/')</strong> (ligne {L.recommencer}). Le routeur vit hors de React : on lui parle
                directement. Une navigation efface l’erreur précédente.
              </>
            ) : (
              <>
                <strong>Le &lt;Link to="/"&gt; change l’URL</strong> (ligne {L.lienAccueil}), sans recharger la page.
              </>
            )}
          </div>
        </li>
        <li>
          <div>
            <strong>Le routeur retient la racine et sa route index</strong> (lignes {L.racine} et {L.index}) : il dessine{' '}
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
  }

  return (
    <div className="visu">
      <div>
        <div onClickCapture={noter}>
          <DemoErreursNiveaux />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!etapes ? (
          <p className="consigne">Cliquez « Page avec son errorElement », puis « Page sans errorElement ».</p>
        ) : (
          <ol className="etapes" aria-live="polite">
            {etapes}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function Erreur')} reperes={reperes} />
    </div>
  )
}
