import { useRef, useState, type MouseEvent } from 'react'
import source from '../demos/d41-use-effect-event.tsx?raw'
import DemoEffectEvent from '../demos/d41-use-effect-event'
import { CodeSource, ligneDe } from './CodeSource'
import { useObserverDom } from './observer-dom'

type Trace = { geste: 'salon'; de: string; vers: string } | { geste: 'theme'; vers: string } | { geste: 'vider' }

// Le dernier message reçu par le minuteur, et combien depuis le dernier clic
interface Tic {
  salon: string
  theme: string
  n: number
}

export default function VisuEffectEvent() {
  const [trace, setTrace] = useState<Trace | null>(null)
  const [tic, setTic] = useState<Tic | null>(null)
  // Le contenu du journal au dernier passage : on ne redessine la page que s'il change
  const journal = useRef('')

  // On lit le salon et le thème affichés AVANT que le clic les change
  function clic(e: MouseEvent<HTMLDivElement>) {
    const texte = (e.target as HTMLElement).closest('button')?.textContent ?? ''
    const salon = e.currentTarget.querySelector('strong')?.textContent?.slice(1) ?? ''
    if (texte === 'Changer de salon') setTrace({ geste: 'salon', de: salon, vers: salon === 'general' ? 'formation' : 'general' })
    else if (texte.startsWith('Passer en thème')) setTrace({ geste: 'theme', vers: texte.replace('Passer en thème ', '') })
    else if (texte === 'Vider le journal') setTrace({ geste: 'vider' })
    else return
    setTic(null)
  }

  // Un nouveau « Message reçu » en tête du journal : le setInterval de connecter vient de tourner
  const ref = useObserverDom<HTMLDivElement>((racine) => {
    const liste = racine.querySelector('ul')
    if (!liste || liste.innerHTML === journal.current) return
    journal.current = liste.innerHTML
    const message = liste.querySelector('li')?.textContent?.match(/^Message reçu dans #(\S+) · thème (\S+)/)
    if (message) setTic((t) => ({ salon: message[1], theme: message[2], n: (t?.n ?? 0) + 1 }))
  })

  const l = {
    salon: ligneDe(source, 'setSalon((s) =>'),
    theme: ligneDe(source, 'setTheme(sombre ?'),
    vider: ligneDe(source, 'setLignes([])'),
    connexions: ligneDe(source, 'const connexions'),
    effet: ligneDe(source, 'useEffect(() => connecter'),
    nettoyage: ligneDe(source, 'journal(`Déconnexion'),
    connexion: ligneDe(source, 'journal(`Connexion'),
    message: ligneDe(source, 'journal(`Message reçu'),
    noter: ligneDe(source, 'setLignes((l) => [{ texte, theme'),
  }
  const reperesGeste: Record<number, number> =
    trace?.geste === 'salon'
      ? { [l.salon]: 1, [l.effet]: 2, [l.nettoyage]: 3, [l.connexion]: 3 }
      : trace?.geste === 'theme'
        ? { [l.theme]: 1, [l.effet]: 2, [l.message]: 3, [l.noter]: 3 }
        : trace?.geste === 'vider'
          ? { [l.vider]: 1, [l.connexions]: 2, [l.effet]: 3 }
          : {}
  // Le tic prend le numéro suivant, sans écraser une pastille du geste
  const numeroTic = Math.max(0, ...Object.values(reperesGeste)) + 1
  const reperes = tic ? { [l.message]: numeroTic, [l.noter]: numeroTic, ...reperesGeste } : reperesGeste

  const etapeTic = tic && (
    <li>
      <div>
        <strong>Le setInterval de connecter tourne</strong> (ligne {l.message}), toutes les 2 secondes : il appelle <code>journal</code>, c’est-à-dire{' '}
        <code>noter</code>, qui lit <code>theme</code> au moment de l’appel et ajoute une ligne au journal (ligne {l.noter}).
        <code className="valeur">
          « Message reçu dans #{tic.salon} », theme = '{tic.theme}'
        </code>
        {tic.n > 1 && (
          <p>
            <small>{tic.n} messages depuis {trace ? 'le clic' : 'l’ouverture'}.</small>
          </p>
        )}
      </div>
    </li>
  )

  return (
    <div className="visu">
      <div>
        <div ref={ref} onClickCapture={clic}>
          <DemoEffectEvent />
        </div>

        <h2>Ce qui vient de se passer</h2>
        {!trace ? (
          <>
            <p>
              <small>
                Au chargement : « Connexion, Déconnexion, Connexion ». En développement, StrictMode monte le composant, le démonte puis le remonte,
                pour vérifier que le nettoyage défait bien ce que l’effet a fait. En production, une seule connexion.
              </small>
            </p>
            {etapeTic && (
              <ol className="etapes" aria-live="polite">
                {etapeTic}
              </ol>
            )}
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
            {etapeTic}
          </ol>
        ) : trace.geste === 'theme' ? (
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
                <strong>Le prochain message lit le nouveau thème</strong> : la connexion appelle <code>journal</code>, c’est-à-dire <code>noter</code>{' '}
                (ligne {l.message}), qui lit <code>theme</code> au moment de l’appel (ligne {l.noter}). useEffectEvent donne toujours la valeur la plus
                récente, sans relancer l’effet : le message suivant est marqué « thème {trace.vers} ».
              </div>
            </li>
            {etapeTic}
          </ol>
        ) : (
          <ol className="etapes" aria-live="polite">
            <li>
              <div>
                <strong>Le clic appelle setLignes([])</strong> (ligne {l.vider}) : le journal devient un tableau vide, React redessine le composant.
              </div>
            </li>
            <li>
              <div>
                <strong>connexions est recalculé pendant ce rendu</strong> (ligne {l.connexions}) : il compte les lignes « Connexion » d’un tableau
                vide.
                <code className="valeur">connexions = 0</code>
              </div>
            </li>
            <li>
              <div>
                <strong>lignes n’est pas une dépendance de l’effet</strong> (ligne {l.effet}) : pas de déconnexion, le setInterval continue et le
                prochain message arrive dans 2 secondes au plus.
              </div>
            </li>
            {etapeTic}
          </ol>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'function connecter')} fin={ligneDe(source, 'const panneaux') - 2} reperes={reperes} />
    </div>
  )
}
