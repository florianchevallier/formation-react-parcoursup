import { useState, type MouseEvent } from 'react'
import source from '../demos/d41-use-effect-event.tsx?raw'
import DemoEffectEvent from '../demos/d41-use-effect-event'
import { CodeSource, ligneDe } from './CodeSource'

type Trace = { geste: 'salon'; de: string; vers: string } | { geste: 'theme'; vers: string }

export default function VisuEffectEvent() {
  const [trace, setTrace] = useState<Trace | null>(null)

  // On lit le salon et le thème affichés AVANT que le clic les change
  function clic(e: MouseEvent<HTMLDivElement>) {
    const texte = (e.target as HTMLElement).closest('button')?.textContent ?? ''
    const salon = e.currentTarget.querySelector('strong')?.textContent?.slice(1) ?? ''
    if (texte === 'Changer de salon') setTrace({ geste: 'salon', de: salon, vers: salon === 'general' ? 'formation' : 'general' })
    else if (texte.startsWith('Passer en thème')) setTrace({ geste: 'theme', vers: texte.replace('Passer en thème ', '') })
    else if (texte === 'Vider le journal') setTrace(null)
  }

  const l = {
    salon: ligneDe(source, "setSalon((s) =>"),
    theme: ligneDe(source, "setTheme(sombre ?"),
    effet: ligneDe(source, 'useEffect(() => connecter'),
    nettoyage: ligneDe(source, 'journal(`Déconnexion'),
    connexion: ligneDe(source, 'journal(`Connexion'),
    message: ligneDe(source, 'journal(`Message reçu'),
    noter: ligneDe(source, 'setLignes((l) => [{ texte, theme'),
  }
  const reperes: Record<number, number> =
    trace?.geste === 'salon'
      ? { [l.salon]: 1, [l.effet]: 2, [l.nettoyage]: 3, [l.connexion]: 3 }
      : trace?.geste === 'theme'
        ? { [l.theme]: 1, [l.effet]: 2, [l.message]: 3, [l.noter]: 3 }
        : {}

  return (
    <div className="visu">
      <div>
        <div onClickCapture={clic}>
          <DemoEffectEvent />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <>
            <p className="consigne">Changez de salon, puis changez de thème : le code à droite montre les lignes exécutées.</p>
            <p>
              <small>
                Au chargement, le journal montre déjà « Connexion, Déconnexion, Connexion » : en développement, StrictMode monte le composant, le démonte
                puis le remonte, pour vérifier que le nettoyage défait bien ce que l’effet a fait. En production, une seule connexion. « Vider le
                journal » repart de zéro.
              </small>
            </p>
          </>
        ) : trace.geste === 'salon' ? (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle setSalon('{trace.vers}')</strong> (ligne {l.salon}) : React redessine le composant.
              </div>
            </li>
            <li>
              <div>
                <strong>salon fait partie des dépendances de l’effet</strong> (<code>[salon]</code>, ligne {l.effet}) et il a changé : React doit
                relancer l’effet.
              </div>
            </li>
            <li>
              <div>
                <strong>D’abord le nettoyage, puis l’effet</strong> : « Déconnexion de #{trace.de} » (ligne {l.nettoyage}), puis « Connexion à #
                {trace.vers} » (ligne {l.connexion}). Les messages arrivent maintenant dans #{trace.vers}.
              </div>
            </li>
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle setTheme('{trace.vers}')</strong> (ligne {l.theme}) : React redessine le composant, le panneau change de couleur.
              </div>
            </li>
            <li>
              <div>
                <strong>theme n’est pas une dépendance de l’effet</strong> (ligne {l.effet}, seulement <code>[salon]</code>) : pas de déconnexion, la
                connexion continue.
              </div>
            </li>
            <li>
              <div>
                <strong>Le prochain message lit le nouveau thème</strong> : la connexion appelle <code>journal</code>, c’est-à-dire <code>noter</code> (ligne {l.message}), qui lit{' '}
                <code>theme</code> au moment de l’appel (ligne {l.noter}). useEffectEvent donne toujours la valeur la plus récente, sans relancer
                l’effet : le message suivant est marqué « thème {trace.vers} ».
              </div>
            </li>
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function connecter')} fin={ligneDe(source, 'const panneaux') - 2} reperes={reperes} />
    </div>
  )
}
