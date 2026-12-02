import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import source from '../demos/d35-use-ref.tsx?raw'
import { CompteurRendus } from '../demos/d38-contexte-decoupe'
import { CodeSource, ligneDe } from './CodeSource'

// Number() : sous Node (tests), setInterval renvoie un objet convertible en nombre
type Trace =
  | { type: 'focus'; element: string }
  | { type: 'frappe'; valeur: string }
  | { type: 'lance'; id: number }
  | { type: 'deja'; id: number }
  | { type: 'arrete'; id: number | undefined }
  | { type: 'zero'; avant: number; tourne: boolean }
  | { type: 'demonte'; id: number | undefined }
  | { type: 'monte' }

const L = {
  refDom: ligneDe(source, 'const champ = useRef'),
  refTimer: ligneDe(source, 'const timer = useRef'),
  state: ligneDe(source, 'useState(0)'),
  boutonFocus: ligneDe(source, 'champ.current?.focus()'),
  refChamp: ligneDe(source, 'ref={champ}'),
  garde: ligneDe(source, 'if (timer.current !== undefined) return'),
  lance: ligneDe(source, 'timer.current = window.setInterval'),
  efface: ligneDe(source, 'window.clearInterval(timer.current)'),
  vide: ligneDe(source, 'timer.current = undefined'),
  effet: ligneDe(source, 'useEffect(() => {'),
  nettoyage: ligneDe(source, 'return () => window.clearInterval(timer.current)'),
  affiche: ligneDe(source, 'Chronomètre : {secondes}'),
  zero: ligneDe(source, 'setSecondes(0)'),
}

// Le composant de la démo, recopié tel quel, plus un compte rendu de chaque geste (onTrace) et de chaque seconde (onSecondes)
const UseRefTrace = memo(function UseRefTrace({
  onTrace,
  onSecondes,
}: {
  onTrace: (t: Trace) => void
  onSecondes: (s: number) => void
}) {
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

  useEffect(() => onSecondes(secondes), [secondes, onSecondes])

  return (
    <>
      <div className="carte">
        <label>
          Intitulé <input ref={champ} onChange={(e) => onTrace({ type: 'frappe', valeur: e.target.value })} />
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
        <button
          onClick={() => {
            onTrace({ type: 'zero', avant: secondes, tourne: timer.current !== undefined })
            setSecondes(0)
          }}
        >
          Remettre à zéro
        </button>
        <p>
          <small>
            Rendus de ce composant : <CompteurRendus />
          </small>
        </p>
      </div>
    </>
  )
})

const Etape = ({ children }: { children: ReactNode }) => (
  <li>
    <div>{children}</div>
  </li>
)

function Etapes({ trace }: { trace: Trace }) {
  switch (trace.type) {
    case 'focus':
      return (
        <>
          <Etape>
            <strong>Le clic appelle champ.current?.focus()</strong> (ligne {L.boutonFocus}).
          </Etape>
          <Etape>
            <strong>champ.current est l’élément du DOM</strong> que React y a rangé au montage, grâce à ref={'{champ}'} (ligne{' '}
            {L.refChamp}). Le curseur est dans le champ.
            <code className="valeur">champ.current : {trace.element}</code>
          </Etape>
          <Etape>
            <strong>Aucun rendu :</strong> aucun state n’a changé, React ne rappelle pas DemoUseRef.
          </Etape>
        </>
      )
    case 'frappe':
      return (
        <>
          <Etape>
            <strong>Aucune ligne du composant ne s’exécute.</strong> L’input n’a ni value ni onChange : le navigateur garde le texte
            dans le DOM, pas dans un state. Aucun rendu.
          </Etape>
          <Etape>
            <strong>La ref y donne accès</strong> (ligne {L.refChamp}) : champ.current.value lit le texte au moment voulu.
            <code className="valeur">champ.current.value : '{trace.valeur}'</code>
          </Etape>
        </>
      )
    case 'lance':
      return (
        <>
          <Etape>
            <strong>Le clic appelle demarrer.</strong> timer.current vaut undefined : le garde laisse passer (ligne {L.garde}).
          </Etape>
          <Etape>
            <strong>setInterval renvoie un numéro</strong>, rangé dans la ref (ligne {L.lance}).
            <code className="valeur">timer.current : {trace.id}</code>
          </Etape>
          <Etape>
            <strong>Écrire dans une ref ne redessine pas.</strong> React ne redessine qu’à chaque seconde, quand setSecondes change
            le state.
          </Etape>
        </>
      )
    case 'deja':
      return (
        <>
          <Etape>
            <strong>Le clic appelle demarrer.</strong>
          </Etape>
          <Etape>
            <strong>timer.current n’est plus vide : le garde sort tout de suite</strong> (ligne {L.garde}). Pas de deuxième
            intervalle, le chrono ne s’emballe pas.
            <code className="valeur">timer.current : {trace.id} (déjà lancé)</code>
          </Etape>
        </>
      )
    case 'arrete':
      return (
        <>
          <Etape>
            <strong>Le clic appelle arreter.</strong> clearInterval(timer.current) (ligne {L.efface}){' '}
            {trace.id === undefined ? 'ne fait rien : aucun intervalle ne tourne.' : `arrête l’intervalle n° ${trace.id}.`}
          </Etape>
          <Etape>
            <strong>La ref est vidée</strong> (ligne {L.vide}) : Démarrer pourra relancer. Toujours aucun rendu.
            <code className="valeur">timer.current : undefined</code>
          </Etape>
        </>
      )
    case 'zero':
      return (
        <>
          <Etape>
            <strong>Le clic appelle setSecondes(0)</strong> (ligne {L.zero}) : React range 0 dans le state.
            <code className="valeur">secondes : {trace.avant} → 0</code>
          </Etape>
          <Etape>
            {trace.avant === 0 ? (
              <>
                <strong>secondes valait déjà 0 :</strong> React voit la même valeur et ne redessine pas.
              </>
            ) : (
              <>
                <strong>Le state a changé : React rappelle DemoUseRef</strong> et le chronomètre affiche 0 (ligne {L.affiche}).
              </>
            )}{' '}
            {trace.tourne
              ? 'timer.current n’a pas bougé : l’intervalle tourne toujours et repart de 0.'
              : 'Aucun intervalle ne tourne : le chronomètre reste à 0.'}
          </Etape>
        </>
      )
    case 'demonte':
      return (
        <>
          <Etape>
            <strong>Le composant quitte l’écran.</strong> React appelle la fonction de nettoyage de l’effet (ligne {L.nettoyage}).
          </Etape>
          <Etape>
            <strong>
              {trace.id === undefined
                ? 'Aucun intervalle ne tournait : clearInterval ne fait rien.'
                : `clearInterval arrête l’intervalle n° ${trace.id}.`}
            </strong>{' '}
            Sans ce nettoyage, il continuerait d’appeler setSecondes pour un composant disparu.
          </Etape>
        </>
      )
    case 'monte':
      return (
        <>
          <Etape>
            <strong>React appelle DemoUseRef pour la première fois.</strong> useRef et useState créent des valeurs neuves (lignes{' '}
            {L.refDom}, {L.refTimer}, {L.state}) : l’ancien état est perdu, secondes repart de 0.
          </Etape>
          <Etape>
            <strong>Après le montage, React range le nouvel input dans champ.current</strong> (ligne {L.refChamp}).
          </Etape>
          <Etape>
            <strong>React lance l’effet</strong> (ligne {L.effet}) : il garde la fonction de nettoyage pour le prochain démontage.
          </Etape>
        </>
      )
  }
}

// Nombre d'étapes de chaque trace : l'étape d'une seconde qui passe vient après
const NB_ETAPES: Record<Trace['type'], number> = { focus: 3, frappe: 2, lance: 3, deja: 2, arrete: 2, zero: 2, demonte: 2, monte: 3 }

function reperesDe(trace: Trace | null): Record<number, number> {
  switch (trace?.type) {
    case 'focus':
      return { [L.boutonFocus]: 1, [L.refChamp]: 2 }
    case 'frappe':
      return { [L.refChamp]: 2 }
    case 'lance':
      return { [L.garde]: 1, [L.lance]: 2 }
    case 'deja':
      return { [L.garde]: 2 }
    case 'arrete':
      return { [L.efface]: 1, [L.vide]: 2 }
    case 'zero':
      return trace.avant === 0 ? { [L.zero]: 1 } : { [L.zero]: 1, [L.affiche]: 2 }
    case 'demonte':
      return { [L.nettoyage]: 1 }
    case 'monte':
      return { [L.refDom]: 1, [L.refTimer]: 1, [L.state]: 1, [L.refChamp]: 2, [L.effet]: 3 }
    default:
      return {}
  }
}

export default function VisuUseRef() {
  const [monte, setMonte] = useState(true)
  const [trace, setTrace] = useState<Trace | null>(null)
  // La dernière seconde comptée par l'intervalle, tant qu'il tourne
  const [tic, setTic] = useState<number | null>(null)
  // Le dernier numéro d'intervalle connu, pour raconter le nettoyage au démontage
  const intervalle = useRef<number | undefined>(undefined)

  const suivre = useCallback((t: Trace) => {
    if (t.type === 'lance') intervalle.current = t.id
    if (t.type === 'arrete') intervalle.current = undefined
    if (t.type === 'arrete' || t.type === 'zero') setTic(null)
    setTrace(t)
  }, [])
  // 0 : montage ou remise à zéro, déjà racontés par leur propre trace
  const compter = useCallback((s: number) => {
    if (s > 0) setTic(s)
  }, [])

  const numeroTic = trace ? NB_ETAPES[trace.type] + 1 : 1
  const reperes = tic === null ? reperesDe(trace) : { ...reperesDe(trace), [L.lance]: numeroTic, [L.affiche]: numeroTic }

  return (
    <div className="visu">
      <div>
        <label>
          <input
            type="checkbox"
            checked={monte}
            onChange={(e) => {
              if (e.target.checked) {
                setTrace({ type: 'monte' })
              } else {
                setTrace({ type: 'demonte', id: intervalle.current })
                setTic(null)
                intervalle.current = undefined
              }
              setMonte(e.target.checked)
            }}
          />{' '}
          Afficher le composant (décocher pour le démonter)
        </label>
        {monte && <UseRefTrace onTrace={suivre} onSecondes={compter} />}

        <h2>Ce qui vient de se passer</h2>
        {trace || tic !== null ? (
          <ol className="etapes" aria-live="polite">
            {trace && <Etapes trace={trace} />}
            {tic !== null && (
              <Etape>
                <strong>Une seconde passe : l’intervalle appelle setSecondes((s) =&gt; s + 1)</strong> (ligne {L.lance}). React
                redessine le chronomètre (ligne {L.affiche}).
                <code className="valeur">
                  secondes : {tic - 1} → {tic}
                </code>
              </Etape>
            )}
          </ol>
        ) : (
          <p className="consigne">Cliquez sur Démarrer.</p>
        )}
      </div>

      <CodeSource source={source} debut={ligneDe(source, 'export default function')} reperes={reperes} />
    </div>
  )
}
