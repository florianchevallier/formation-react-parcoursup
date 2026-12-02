import { useSyncExternalStore } from 'react'
import source from '../demos/d43-error-element-niveaux.tsx?raw'
import DemoErreursNiveaux, { router } from '../demos/d43-error-element-niveaux'
import { CodeSource, ligneDe } from './CodeSource'

// La page lit le chemin dans l'état du vrai routeur de la démo : les deux pages plantent toujours.
// (Une erreur de rendu ne passe pas par router.state.errors, réservé aux loaders.)
const abonner = (rappel: () => void) => router.subscribe(rappel)
const lireEtat = () => router.state

const L = {
  racine: ligneDe(source, 'errorElement={erreurRacine}'),
  protegee: ligneDe(source, 'path="protegee"'),
  nue: ligneDe(source, 'path="nue"'),
  plante: ligneDe(source, 'throw new Error('),
  outlet: ligneDe(source, '<Outlet />'),
  erreurRacine: ligneDe(source, 'const erreurRacine'),
  erreurPage: ligneDe(source, 'const erreurPage'),
}

export default function VisuErreursNiveaux() {
  const etat = useSyncExternalStore(abonner, lireEtat)
  const page = etat.location.pathname.slice(1)
  const plantee = page === 'nue' || page === 'protegee'
  const parLaRacine = page === 'nue'

  const reperes = !plantee
    ? {}
    : parLaRacine
      ? { [L.nue]: 1, [L.plante]: 1, [L.racine]: 2, [L.erreurRacine]: 3 }
      : { [L.protegee]: 1, [L.plante]: 1, [L.erreurPage]: 2, [L.outlet]: 3 }

  return (
    <div className="visu">
      <div>
        <DemoErreursNiveaux />

        <h2>Ce qui vient de se passer</h2>
        {!plantee ? (
          <p className="consigne">Cliquez un des deux liens : le code à droite montre quel errorElement attrape l’erreur.</p>
        ) : (
          <ol className="etapes" aria-live="polite">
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
                    <strong>La route nue n’a pas d’errorElement</strong> : l’erreur remonte à la route parente, la racine (ligne {L.racine}),
                    qui en a un.
                  </div>
                </li>
                <li>
                  <div>
                    <strong>L’errorElement de la racine remplace tout ce qu’elle dessinait</strong> (ligne {L.erreurRacine}) : le Layout et son
                    menu disparaissent.
                    <code className="valeur">{'racine : <Layout /> (menu)  ← remplacée\n└ nue : pas d’errorElement'}</code>
                    <p>
                      <small>« Recommencer » renvoie le routeur à l’accueil.</small>
                    </p>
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
                    <strong>Seule la page est remplacée</strong>, dans l’<code>&lt;Outlet /&gt;</code> du Layout (ligne {L.outlet}) : le menu
                    reste.
                    <code className="valeur">{'racine : <Layout /> (menu)  ← reste\n└ protegee : son errorElement  ← remplacée'}</code>
                  </div>
                </li>
              </>
            )}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function Erreur')} reperes={reperes} />
    </div>
  )
}
