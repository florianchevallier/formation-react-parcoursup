import { memo, useCallback, useEffect, useRef, useState } from 'react'
import source from '../demos/d35-use-ref.tsx?raw'
import { CompteurRendus } from '../demos/d38-contexte-decoupe'
import { CodeSource, ligneDe } from './CodeSource'

// Number() : sous Node (tests), setInterval renvoie un objet convertible en nombre
type Trace =
  | { type: 'focus'; element: string }
  | { type: 'lance'; id: number }
  | { type: 'deja'; id: number }
  | { type: 'arrete'; id: number | undefined }
  | { type: 'demonte'; id: number | undefined }

const L = {
  boutonFocus: ligneDe(source, 'champ.current?.focus()'),
  refChamp: ligneDe(source, 'ref={champ}'),
  boutons: ligneDe(source, 'onClick={demarrer}'),
  garde: ligneDe(source, 'if (timer.current !== undefined) return'),
  lance: ligneDe(source, 'timer.current = window.setInterval'),
  efface: ligneDe(source, 'window.clearInterval(timer.current)'),
  vide: ligneDe(source, 'timer.current = undefined'),
  nettoyage: ligneDe(source, 'return () => window.clearInterval(timer.current)'),
}

// Le composant de la démo, recopié tel quel, plus un compte rendu de chaque geste (onTrace)
const UseRefTrace = memo(function UseRefTrace({ onTrace }: { onTrace: (t: Trace) => void }) {
  const champ = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const [secondes, setSecondes] = useState(0)

  const demarrer = () => {
    if (timer.current !== undefined) return onTrace({ type: 'deja', id: Number(timer.current) })
    timer.current = window.setInterval(() => setSecondes((s) => s + 1), 1000)
    onTrace({ type: 'lance', id: Number(timer.current) })
  }
  const arreter = () => {
    onTrace({ type: 'arrete', id: timer.current === undefined ? undefined : Number(timer.current) })
    window.clearInterval(timer.current)
    timer.current = undefined
  }

  useEffect(() => {
    return () => window.clearInterval(timer.current)
  }, [])

  return (
    <>
      <div className="carte">
        <label>
          Intitulé <input ref={champ} />
        </label>
        <button
          onClick={() => {
            champ.current?.focus()
            onTrace({ type: 'focus', element: `<${champ.current?.tagName.toLowerCase()}>` })
          }}
        >
          Mettre le focus dans le champ
        </button>
      </div>
      <div className="carte">
        <p>Chronomètre : {secondes} s</p>
        <button onClick={demarrer}>Démarrer</button> <button onClick={arreter}>Arrêter</button>{' '}
        <button onClick={() => setSecondes(0)}>Remettre à zéro</button>
        <p>
          <small>
            Rendus de ce composant : <CompteurRendus />
          </small>
        </p>
      </div>
    </>
  )
})

function Etapes({ trace }: { trace: Trace }) {
  switch (trace.type) {
    case 'focus':
      return (
        <>
          <li>
            <div>
              <strong>Le clic appelle champ.current?.focus()</strong> (ligne {L.boutonFocus}).
            </div>
          </li>
          <li>
            <div>
              <strong>champ.current est l’élément du DOM</strong> que React y a rangé au montage, grâce à ref={'{champ}'} (ligne{' '}
              {L.refChamp}). Le curseur est dans le champ.
              <code className="valeur">champ.current : {trace.element}</code>
            </div>
          </li>
          <li>
            <div>
              <strong>Aucun rendu :</strong> aucun state n’a changé, le compteur de rendus ne bouge pas.
            </div>
          </li>
        </>
      )
    case 'lance':
      return (
        <>
          <li>
            <div>
              <strong>Le clic appelle demarrer.</strong> timer.current vaut undefined : le garde laisse passer (ligne {L.garde}).
            </div>
          </li>
          <li>
            <div>
              <strong>setInterval renvoie un numéro</strong>, rangé dans la ref (ligne {L.lance}).
              <code className="valeur">timer.current : {trace.id}</code>
            </div>
          </li>
          <li>
            <div>
              <strong>Écrire dans une ref ne redessine pas.</strong> Le compteur de rendus ne bouge qu’à chaque seconde, quand
              setSecondes change le state.
            </div>
          </li>
        </>
      )
    case 'deja':
      return (
        <>
          <li>
            <div>
              <strong>Le clic appelle demarrer.</strong>
            </div>
          </li>
          <li>
            <div>
              <strong>timer.current n’est plus vide : le garde sort tout de suite</strong> (ligne {L.garde}). Pas de deuxième
              intervalle, le chrono ne s’emballe pas.
              <code className="valeur">timer.current : {trace.id} (déjà lancé)</code>
            </div>
          </li>
        </>
      )
    case 'arrete':
      return (
        <>
          <li>
            <div>
              <strong>Le clic appelle arreter.</strong> clearInterval(timer.current) (ligne {L.efface}){' '}
              {trace.id === undefined ? 'ne fait rien : aucun intervalle ne tourne.' : `arrête l’intervalle n° ${trace.id}.`}
            </div>
          </li>
          <li>
            <div>
              <strong>La ref est vidée</strong> (ligne {L.vide}) : Démarrer pourra relancer. Toujours aucun rendu.
              <code className="valeur">timer.current : undefined</code>
            </div>
          </li>
        </>
      )
    case 'demonte':
      return (
        <>
          <li>
            <div>
              <strong>Le composant quitte l’écran.</strong> React appelle la fonction de nettoyage de l’effet (ligne {L.nettoyage}).
            </div>
          </li>
          <li>
            <div>
              <strong>
                {trace.id === undefined
                  ? 'Aucun intervalle ne tournait : clearInterval ne fait rien.'
                  : `clearInterval arrête l’intervalle n° ${trace.id}.`}
              </strong>{' '}
              Sans ce nettoyage, il continuerait d’appeler setSecondes pour un composant disparu.
            </div>
          </li>
        </>
      )
  }
}

function reperesDe(trace: Trace | null): Record<number, number> {
  switch (trace?.type) {
    case 'focus':
      return { [L.boutonFocus]: 1, [L.refChamp]: 2 }
    case 'lance':
      return { [L.garde]: 1, [L.lance]: 2 }
    case 'deja':
      return { [L.garde]: 2 }
    case 'arrete':
      return { [L.efface]: 1, [L.vide]: 2 }
    case 'demonte':
      return { [L.nettoyage]: 1 }
    default:
      return {}
  }
}

export default function VisuUseRef() {
  const [monte, setMonte] = useState(true)
  const [trace, setTrace] = useState<Trace | null>(null)
  // Le dernier numéro d'intervalle connu, pour raconter le nettoyage au démontage
  const intervalle = useRef<number | undefined>(undefined)

  const suivre = useCallback((t: Trace) => {
    if (t.type === 'lance') intervalle.current = t.id
    if (t.type === 'arrete') intervalle.current = undefined
    setTrace(t)
  }, [])

  return (
    <div className="visu">
      <div>
        <label>
          <input
            type="checkbox"
            checked={monte}
            onChange={(e) => {
              if (!e.target.checked) {
                setTrace({ type: 'demonte', id: intervalle.current })
                intervalle.current = undefined
              }
              setMonte(e.target.checked)
            }}
          />{' '}
          Afficher le composant (décocher pour le démonter)
        </label>
        {monte && <UseRefTrace onTrace={suivre} />}

        <h2>Ce qui vient de se passer</h2>
        {trace ? (
          <ol className="etapes" aria-live="polite">
            <Etapes trace={trace} />
          </ol>
        ) : (
          <p className="consigne">
            Mettez le focus, puis cliquez deux fois sur Démarrer, puis Arrêter. Le code à droite montre les lignes exécutées. Le
            compteur de rendus montre ce qui redessine l’écran, et ce qui ne le redessine pas.
          </p>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'export default function')} reperes={reperesDe(trace)} />
    </div>
  )
}
